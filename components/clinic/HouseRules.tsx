import { houseRules } from "@/lib/content";

export const HouseRules = () => (
  <ol className="rules">
    {houseRules.map(({ name, line }) => (
      <li key={name}>
        <h3 className="d-s">{name}</h3>
        <p>{line}</p>
      </li>
    ))}
  </ol>
);
