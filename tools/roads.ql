[out:json][timeout:120];
way["highway"~"^(motorway|trunk|primary|secondary|tertiary|unclassified|residential|service|living_street|track|road|.*_link)$"](46.03,-80.57,46.46,-79.20);
convert way ::geom=geom(),highway=t["highway"],access=t["access"],service=t["service"];
out geom;
