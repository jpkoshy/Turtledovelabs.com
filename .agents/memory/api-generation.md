---
name: API generation compatibility
description: Why the API generator cannot rely on automatic Zod version detection
---
Keep the generator explicitly aligned with the Zod major resolved by the API validation package.
**Why:** Automatic detection generated Zod 4 email validation against a Zod 3 root import, even though the project also supports Zod 4 subpath imports.
**How to apply:** When upgrading Zod or Orval, regenerate and typecheck the libraries before changing the version override.
