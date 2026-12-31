"""Fail before a lab export or sync if the workload scope is unexpected."""

import json
import sys


def check(spec, namespace=None):
    destination = spec.get("destination", {})
    if (
        destination.get("server") != "https://kubernetes.default.svc"
        or (namespace if namespace is not None else destination.get("namespace"))
        not in {"platform-a", "platform-b", "platform-a-preview", "platform-adopt"}
        or destination.get("name")
        or spec.get("syncPolicy", {}).get("automated") is not None
    ):
        raise SystemExit("STOP: unexpected destination or automated sync in recovery scope")


found = False
for item in json.load(sys.stdin)["items"]:
    if item["kind"] == "Application":
        check(item["spec"])
        found |= item["metadata"]["name"] == "team-a-web"
    elif item["kind"] == "ApplicationSet":
        # The course uses a single top-level template; reject other overrides.
        spec = item["spec"]
        generators = spec.get("generators", [])
        if spec.get("templatePatch") or any(
            set(generator) != {"list"} or "template" in generator["list"]
            for generator in generators
        ):
            raise SystemExit("STOP: unsupported ApplicationSet generator or override")
        template = spec["template"]["spec"]
        if template["destination"].get("namespace") == "{{.namespace}}":
            elements = [entry for generator in generators for entry in generator["list"]["elements"]]
            if not elements:
                raise SystemExit("STOP: no ApplicationSet elements to validate")
            for entry in elements:
                check(template, entry["namespace"])
        else:
            check(template)
if not found:
    raise SystemExit("STOP: team-a-web missing")
