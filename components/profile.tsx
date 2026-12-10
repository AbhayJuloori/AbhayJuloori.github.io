import { skillGroups, targetRoles } from "@/lib/profile";

export function Profile() {
  return (
    <div className="profile" data-reveal>
      <div className="profile__roles">
        <p className="eyebrow">Target roles</p>
        <ul>
          {targetRoles.map((role) => <li key={role}>{role}</li>)}
        </ul>
      </div>
      <dl className="profile__skills">
        {skillGroups.map((group) => (
          <div key={group.label}>
            <dt>{group.label}</dt>
            <dd>{group.items}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
