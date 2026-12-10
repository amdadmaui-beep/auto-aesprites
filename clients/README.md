# Clients

One folder per editing client. Each README is a short map: who they are, price, open orders,
rules, the style skill, and where every source file, code file and finished clip lives.

| Client | Style skill | Price | Folder |
|---|---|---|---|
| Jackie Kashian | `jackie-edit-style` | $25/clip | [jackie/](jackie/README.md) |
| Brenda Pontiff | `brenda-edit-style` | $30/clip flat | [brenda/](brenda/README.md) |
| Patricia Yeazell | (her own, see README) | $25/clip, pays only for clips she posts | [patricia/](patricia/README.md) |

Nothing was moved here. Videos stay in `video/public/`, `video/src/` and `video/out/`, because
Remotion's `staticFile()` paths and the skills point at those places. These READMEs only link to them.

When a client's status changes (new order, price, delivery), update their README and the matching
memory file in the same step, so they never disagree.
