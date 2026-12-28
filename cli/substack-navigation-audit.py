#!/usr/bin/env python3
"""Project an explicit, already observed public Substack archive into a
versioned navigation inventory. No network, no browser writes, no publishing.
Directed relation identity is the pair of stable publication IDs."""
import argparse, hashlib, json, re
from html.parser import HTMLParser
from urllib.parse import urlsplit
from pathlib import Path

SCHEMA = "ubikia.substack-navigation-audit/v1"
ID = re.compile(r"substack:[1-9][0-9]*\Z")
SLUG = re.compile(r"/p/[a-zA-Z0-9_-]+/?\Z")

class Anchors(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.links = []
    def handle_starttag(self, tag, attrs):
        if tag == "a":
            hrefs = [v for k, v in attrs if k == "href" and v]
            if len(hrefs) == 1:
                self.links.append(hrefs[0])

def origin_of(archive):
    u = urlsplit(archive)
    if (u.scheme != "https" or not re.fullmatch(r"[a-z0-9-]+\.substack\.com", u.netloc)
            or u.path != "/archive" or u.query or u.fragment):
        raise ValueError("archive_origin_invalid")
    return "https://" + u.netloc

def canonical(url, origin):
    try:
        u = urlsplit(url)
        if "https://" + u.netloc == origin and u.scheme == "https" and SLUG.fullmatch(u.path):
            return origin + u.path.rstrip("/")
    except ValueError:
        pass
    return None

def build_audit(snapshot, ledger, proposals=(), previous=None):
    if previous is not None and (previous.get("schema") != SCHEMA or
                                 previous.get("archive_url") != snapshot["archive_url"]):
        raise ValueError("previous_audit_invalid")
    origin = origin_of(snapshot["archive_url"])
    stamp = snapshot["observed_at"]
    old = previous or {}
    posts = {p["id"]: dict(p) for p in old.get("posts", [])}
    by_url = {p["url"]: p["id"] for p in posts.values()}
    registered = {p["id"]: p for p in ledger["entries"] if p["platform"] == "substack"}
    current = {}
    observed_urls = set()
    for raw in snapshot["posts"]:
        url = canonical(raw["url"], origin)
        if not url or url != raw["url"] or url in observed_urls:
            raise ValueError("archive_locator_invalid_or_duplicate")
        observed_urls.add(url)
        if raw.get("status") != "observed_public":
            continue
        pid = raw["id"]
        body = raw["body_html"]
        digest = hashlib.sha256(body.encode()).hexdigest()
        if (not ID.fullmatch(pid) or pid in current or digest != raw["body_sha256"] or
            (url in by_url and by_url[url] != pid) or
            (pid in posts and posts[pid]["url"] != url)):
            raise ValueError("observation_integrity_invalid")
        parser = Anchors()
        parser.feed(body)
        link_urls = sorted({v for href in parser.links if (v := canonical(href, origin)) and v != url})
        entry = registered.get(pid)
        current[pid] = {
            "id": pid, "url": url, "title": raw["title"],
            "published_at": raw["published_at"], "body_sha256": digest,
            "outgoing_urls": link_urls,
            "custody": ("snapshot_registered" if entry and entry.get("published_html")
                        else "appearance_only" if entry else "not_registered"),
        }
        old_post = posts.get(pid)
        if old_post and "source_candidates" in old_post:
            current[pid]["source_candidates"] = old_post["source_candidates"]
        same_observation = old_post and all(old_post.get(k) == v for k,v in current[pid].items())
        current[pid]["observed_at"] = old_post["observed_at"] if same_observation else stamp
        current[pid]["coverage"] = "observed_in_latest_scan"
        by_url[url] = pid
    for pid, row in posts.items():
        if pid not in current:
            row["coverage"] = "not_observed_in_latest_scan"
    posts.update(current)
    relations = {r["id"]: dict(r) for r in old.get("relations", [])}
    present = set()
    for pid, row in current.items():
        for url in row["outgoing_urls"]:
            tid = by_url.get(url)
            if tid and tid != pid:
                rid = pid + "->" + tid
                present.add(rid)
                if rid not in relations:
                    relations[rid] = {"id": rid, "from": pid, "to": tid}
    for p in proposals:
        fr, to = p["from"], p["to"]
        if fr not in current or to not in current or fr == to or not p["reason"].strip():
            raise ValueError("proposal_endpoint_unverified")
        if p["priority"] not in ("first", "later"):
            raise ValueError("proposal_priority_invalid")
        rid = fr + "->" + to
        row = relations.setdefault(rid, {"id": rid, "from": fr, "to": to})
        proposed = {"reason": p["reason"], "priority": p["priority"], "theme": p["theme"]}
        if "proposal" in row:
            if any(row["proposal"].get(k) != v for k,v in proposed.items()):
                raise ValueError("proposal_conflict:" + rid)
        else:
            row["proposal"] = {**proposed, "source_body_sha256": current[fr]["body_sha256"],
                               "target_body_sha256": current[to]["body_sha256"], "proposed_at": stamp}
    for rid, row in relations.items():
        fr, to = row["from"], row["to"]
        if fr not in current:
            row["status"] = "source_unobserved"
            continue
        prior_observation = row.get("last_present")
        if rid in present:
            row["status"] = "observed_public"
            evidence = {"source_body_sha256": current[fr]["body_sha256"], "target_url": posts[to]["url"]}
            if not prior_observation or any(prior_observation.get(k) != v for k,v in evidence.items()):
                row["last_present"] = {**evidence, "observed_at": stamp}
            row.pop("review_required", None)
        elif prior_observation:
            row["status"] = "previously_observed_missing"
            row["review_required"] = True
        elif "proposal" in row:
            row["status"] = "proposed_missing"
            p = row["proposal"]
            row["review_required"] = (to not in current or p["source_body_sha256"] != current[fr]["body_sha256"]
                                      or p["target_body_sha256"] != current[to]["body_sha256"])
    result = {"schema": SCHEMA, "archive_url": snapshot["archive_url"],
              "coverage": "loaded_archive_links_only_not_certified_exhaustive",
              "posts": sorted(posts.values(), key=lambda p:p["id"]),
              "relations": sorted(relations.values(), key=lambda r:r["id"])}
    result["updated_at"] = old.get("updated_at", stamp)
    if result != previous:
        result["updated_at"] = stamp
    return result

def check_guide(guide, navigation, reviewed):
    """Report coverage and changes since the guide's reviewed graph.
    A changed fingerprint requests judgment, not automatic rewriting.
    The inputs are registered observations, not a fresh remote scan.
    """
    if any(x.get("schema") != SCHEMA for x in (navigation, reviewed)):
        raise ValueError("navigation_schema_invalid")
    if navigation["archive_url"] != reviewed["archive_url"]:
        raise ValueError("navigation_origin_changed")
    origin = origin_of(navigation["archive_url"])
    def index(graph):
        out = {}
        for post in graph["posts"]:
            pid = post["id"]
            if not ID.fullmatch(pid) or pid in out or canonical(post["url"], origin) != post["url"]:
                raise ValueError("guide_navigation_identity_invalid")
            out[pid] = post
        if len({p["url"] for p in out.values()}) != len(out):
            raise ValueError("guide_navigation_duplicate_url")
        return out
    current, old = index(navigation), index(reviewed)
    # This pilot reads ordinary inline Markdown HTTP links used in the trail,
    # not a general Markdown AST or a remote link checker.
    links = {u for href in re.findall(r"\]\((https://[^\s)]+)\)", guide)
             if (u := canonical(href, origin))}
    known = {p["url"] for p in current.values()}
    missing = sorted(pid for pid,p in current.items() if p["url"] not in links)
    added = sorted(current.keys() - old.keys())
    absent = sorted(old.keys() - current.keys())
    changed = sorted(pid for pid in current.keys() & old.keys()
                     if any(current[pid].get(k) != old[pid].get(k)
                            for k in ("body_sha256", "url", "title", "published_at")))
    def edges(graph):
        return {(r["from"], r["to"]) for r in graph["relations"]
                if r.get("status") == "observed_public"}
    new_edges = sorted(edges(navigation) - edges(reviewed))
    lost_edges = sorted(edges(reviewed) - edges(navigation))
    unobserved = sorted(pid for pid,p in current.items()
                        if p.get("coverage") != "observed_in_latest_scan")
    unknown = sorted(links - known)
    return {
        "schema": "ubikia.substack-guide-check/v1",
        "scope": "registered_observations_only",
        "article_count": len(current), "linked_count": len(current)-len(missing),
        "missing_from_guide": missing, "links_outside_registered_inventory": unknown,
        "newly_registered": added, "absent_from_current_inventory": absent,
        "changed_since_review": changed, "new_observed_relations": new_edges,
        "previous_relations_not_currently_observed": lost_edges,
        "not_observed_in_latest_scan": unobserved,
        "review_required": bool(missing or unknown or added or absent or changed
                                or new_edges or lost_edges or unobserved)
    }

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--observations")
    parser.add_argument("--check-guide")
    parser.add_argument("--navigation")
    parser.add_argument("--reviewed-navigation")
    parser.add_argument("--ledger")
    parser.add_argument("--proposals")
    parser.add_argument("--previous")
    args = parser.parse_args()
    read = lambda p: json.loads(Path(p).read_text(encoding="utf-8"))
    if args.check_guide:
        if not args.navigation or not args.reviewed_navigation or args.observations or args.ledger or args.previous or args.proposals:
            parser.error("--check-guide requires --navigation and --reviewed-navigation only")
        print(json.dumps(check_guide(Path(args.check_guide).read_text(encoding="utf-8"),
                                     read(args.navigation), read(args.reviewed_navigation)),
                         indent=2, ensure_ascii=False))
        return
    if not args.observations or not args.ledger or args.navigation or args.reviewed_navigation:
        parser.error("--observations and --ledger required for archive audit")
    result = build_audit(read(args.observations), read(args.ledger),
                         read(args.proposals) if args.proposals else (),
                         read(args.previous) if args.previous else None)
    print(json.dumps(result, indent=2, ensure_ascii=False))
if __name__ == "__main__":
    main()
