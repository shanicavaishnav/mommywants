// title|why it matters|if skipped|common mistake
const S = (name: string, tag: string, rows: string) => ({ name, tag, items: rows.trim().split('\n').map(r => { const [title, why, skip, mistake] = r.split('|'); return { id: name + ':' + title, title, why, skip, mistake } }) })
export const STAGES = [
S('Idea', 'Find a problem worth solving.', `
Define the problem|Anchors every later choice.|You build something nobody needs.|Describing your solution instead.
Identify target customer|Focuses product and sales.|Messaging reaches no one.|Targeting everyone.
Research competitors|Shows gaps and price anchors.|You miss obvious alternatives.|Ignoring manual workarounds.
Validate the idea|Tests demand cheaply.|Months go into untested guesses.|Counting compliments as demand.
Value proposition|Says why to choose you.|Buyers can't tell you apart.|Listing features, not outcomes.`),
S('Business Setup', 'Make it official.', `
Register the business|Creates a legal entity.|Contracts and banking stall.|Delaying until a deal appears.
Choose business structure|Sets liability and funding options.|Costly conversion later.|Copying another founder.
Set up business banking|Separates company money.|Messy books.|Using a personal account.
Understand basic taxes|Avoids penalties.|Surprise bills.|Forgetting filing dates.
Set up accounting|Shows true cash position.|Decisions rely on guesses.|Reconciling once a year.
Create basic contracts|Protects work and payment.|Disputes and lost IP.|Unadapted templates.`),
S('Build', 'Make something people pay for.', `
Pricing|Drives revenue and positioning.|Margins stay unknown.|Pricing from cost or fear.
Branding|Builds recognition and trust.|You look interchangeable.|Polishing logos before demand.
Hiring|Adds capacity where it matters.|Founder becomes the bottleneck.|Hiring before the role is clear.
Define product/service|Sets scope.|Endless feature creep.|No list of non-goals.
Create MVP|Gets real feedback early.|Late, expensive learning.|Building too much.
Website|Gives buyers a place to act.|Interest is lost.|No clear call to action.
Suppliers/partners|Secures delivery.|Delays and quality issues.|One untested supplier.`),
S('Launch', 'Get your first customers.', `
Marketing plan|Spends budget with intent.|Random, unmeasured activity.|Too many channels.
Sales channels|Decides how buyers purchase.|Leads go nowhere.|Assuming self-serve will work.
Launch checklist|Prevents avoidable failures.|Broken first impressions.|Not testing payments.
Customer support|Keeps early users.|Churn and bad reviews.|No owner for replies.
Feedback collection|Guides the next build.|You repeat mistakes.|Only hearing the loudest.`),
S('Run', 'Operate with a steady rhythm.', `
Revenue|Shows business health.|Problems surface late.|Confusing bookings with revenue.
Expenses|Protects runway.|Cash disappears quietly.|Ignoring small subscriptions.
Customers|Retention compounds.|Churn goes unnoticed.|Only chasing new logos.
Operations|Makes work repeatable.|Constant firefighting.|Undocumented processes.
Team|Aligns ownership.|Duplicated or dropped work.|No clear owners.
KPIs|Focuses attention.|Debates replace data.|Tracking vanity metrics.
Monthly business review|Forces course correction.|Drift continues.|Reporting without decisions.`),
]
