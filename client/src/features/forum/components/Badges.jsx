import React from "react";
import { CheckCircle2, Lock, Pin } from "lucide-react";
import { threadBadges } from "../utils/forumFormat";

const ICONS = { pinned: Pin, answered: CheckCircle2, locked: Lock };

const Badges = ({ thread }) =>
  threadBadges(thread).map(({ id, label }) => {
    const Icon = ICONS[id];
    return (
      <span key={id} className={`fm-badge ${id}`}>
        <Icon size={14} aria-hidden="true" /> {label}
      </span>
    );
  });

export default Badges;
