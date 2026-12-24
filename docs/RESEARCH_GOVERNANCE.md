# Research governance

What the system enforces now, what still depends on people, and what isn't built.

## Enforced by the database

| Rule | Effect |
|---|---|
| Ethics approval needs evidence | `approved` and `exempt` require the body's name and a reference |
| No self-approval by a study lead | Recording a decision needs a separate permission, held by the COO and Super Administrator |
| Consent before collection | A survey can't be published without participant information and a consent statement |
| Consent is specific | The exact wording and version agreed to are stored with each participant |
| Pseudonymous participants | There is nowhere to store a name, email or phone number |
| Source data is permanent | Dataset versions can't be edited; cleaned versions point to their source |
| Results carry their limits | Sample size and missing count are required on every result |
| Published research shows its working | Papers and industry reports need a method and limitations |
| Case studies are consented and evidenced | Client approval to publish; evidence for any outcome |

The public site shows a study's ethics status in words, including "No ethics approval."

## Depends on people

- The system records that an approval exists. It can't check that it's genuine.
- Withdrawal marks a participant and their consent. Whether data already analysed can be removed must be explained **before** they agree.
- Free-text answers can contain names. Someone must read them before they are quoted or analysed.

## To settle before the first study

1. Which ethics committee or review route applies.
2. The smallest group People Intelligence will report on, so no employee can be identified.
3. How long participant data is kept.
4. The minimum age of participants, and how it's confirmed.
5. Who handles withdrawal requests, and how quickly.

## Analysis standards for Phase 7

- Show the sample size, missing data and confidence interval with each estimate.
- Never describe a correlation as a cause.
- Label automated sentiment as an estimate about text, not about feelings.
- Compare studies only when question wording, scale, population and sampling match. A shared variable name isn't enough.
- AI-assisted text must link to the result it describes, or it can't be saved.
