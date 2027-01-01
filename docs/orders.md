# Orders in the quest journal

Each Order has a file under `shared/orders/`. Edit its `order` and `quests` exports. The keys are `cutwardens`, `shoalwalkers`, `tidecallers`, `redwake` and `wakewrights`. The registry builds `orders[id].quests` from the job IDs and passes the jobs to the same book as the towns. Keep imports out of the job engine in these files so the registry can load first.

- Use a unique job ID, a qualified `giver` such as `place.person`, `order` set to the file's ID, and an integer `rank` starting at 1. Supply the ordinary steps, text and reward. A giver must already be in the town or settlement cast.
- A choice option's `end` is the saved outcome in `p.jobs.done[id].e`. The array `b` keeps each choice index. For a later offer conditional on that outcome, set `endings: {'prior.id':'outcome'}` on the later job. Use `requires` for completed jobs regardless of outcome. A `next` link starts its successor immediately and all incoming links are prerequisites. Keep mutually exclusive paths inside `then` when they share a successor.
- For local consequences use the individual's outcome. Use `changes` only for something everybody sharing a lake should see.
- A nearby clan member can accept the ordinary invitation if eligible. Both must sign on, stand together and reach the same step on the same path. Choices belong to each person. Finish with a shared step like `ask` if they should turn it in together. A hunt counts for nearby participants. Use `together` for an additional bundle.
- `rankOf(p,order)` takes an ID or definition. Zero means outside. Each finish adds one point to `p.jobs.orders[id].standing`. Each rank's `need` is cumulative. The journal displays `gives`. Gate the actual right or house feature on the rank. Leaving pauses work without surrendering standing.
- For a member's spoken opening, set `order.greetings['place.person']` to one line per rank. Include the lines and their cast in the audio script with unrecorded IDs in pending. Keep the mark an existing icon name and the colour a CSS colour.

L opens Quests. Use left and right to reach Orders, down to the list, up and down to select, right for actions and Enter to choose. Left returns to the list. The controller uses the usual directional navigation and A, with X for tracking and B to cancel a confirmation.
