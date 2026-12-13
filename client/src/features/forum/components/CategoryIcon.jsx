import React from "react";
import { Backpack, Leaf, Lightbulb, LifeBuoy, MapPin, MessagesSquare, Users } from "lucide-react";

const ICONS = {
  ALL: MessagesSquare,
  GENERAL: Backpack,
  TRIP_HELP: LifeBuoy,
  TRAVEL_TIPS: Lightbulb,
  ECO_PRACTICES: Leaf,
  LOCAL_KNOWLEDGE: MapPin,
  MEETUPS: Users,
};

const CategoryIcon = ({ category, size = 22 }) => {
  const Icon = ICONS[category] || Backpack;
  return <Icon size={size} aria-hidden="true" />;
};

export default CategoryIcon;
