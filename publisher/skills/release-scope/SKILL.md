---
name: release-scope
description: "release scope completeness required manifest missing inventory unexpected duplicate document"
---
# Release scope and inventory completeness
Before putting a packet into release review, enumerate its intended document IDs independently of the files found. An absent list is not equivalent to an empty list. The release requires at least one document. Compare declared documents against the intended list; missing, unexpected or duplicate IDs hold the packet. Require each document to declare its label inventory and reference inventory (empty arrays are valid evidence only when the extraction is attested complete). Never infer completeness from selected pages or a successful parser run. The checker cannot validate a completeness assertion against actual source files; obtain independent inventory evidence before relying on it.
