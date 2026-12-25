---
name: cross-reference
description: "reference target document revision label dangling reference"
---
# Versioned cross-document references
Each reference explicitly identifies target document ID, target revision and canonical label. Resolve only against the current packet manifest; the target must exist exactly once and its revision must match; the label must appear once in its attested inventory. Unknown target, stale target revision, missing label or malformed reference holds release. A target label existing in another revision is not evidence this revision is correct. No guessing from similar labels and no rewriting references.
