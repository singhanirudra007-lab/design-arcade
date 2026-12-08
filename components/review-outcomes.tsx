import { DisclosureGroup, Disclosure, DisclosureTrigger, DisclosurePanel } from "./ui/disclosure-group";

const outcomes = [
  { id: "0", title: "Spot what slows people down", detail: "Identify a hard-to-reach button or a crowded settings menu and explain how it affects the task." },
  { id: "1", title: "Explain a design decision", detail: "Use hierarchy, contrast, and proximity to show why a revised layout is easier to scan." },
  { id: "2", title: "Give feedback someone can act on", detail: "Connect a usability issue to a specific fix, like adding upload progress so people know their file is on its way." },
  { id: "3", title: "Which issue should we fix first?", detail: "Start with the user’s goal. If a checkout error prevents payment, address it before polishing the receipt layout. Explain how often the problem occurs and whether people can recover." },
  { id: "4", title: "How will we know the change helped?", detail: "Pick one task and a sign of success. After revising a filter menu, ask people to find a specific item and compare how often they succeed on their first try." },
];

export function ReviewOutcomes({ items = outcomes, labelledBy = "outcomes-heading" } = {}) {
  return <DisclosureGroup defaultExpandedKeys={["0"]} aria-labelledby={labelledBy}>
    {items.map(({ id, title, detail }) => (
      <Disclosure key={id} id={id}>
        <DisclosureTrigger>{title}</DisclosureTrigger>
        <DisclosurePanel>{detail}</DisclosurePanel>
      </Disclosure>
    ))}
  </DisclosureGroup>;
}
