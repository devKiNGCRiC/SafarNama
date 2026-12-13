// The colour of each state on both maps, chosen so that no two neighbours share one.
const GROUPS = {
  saffron: [
    "Arunachal Pradesh",
    "Gujarat",
    "Karnataka",
    "Ladakh",
    "Manipur",
    "Puducherry",
    "Punjab",
    "Tripura",
    "Uttar Pradesh",
    "West Bengal",
  ],
  white: [
    "Andaman and Nicobar Islands",
    "Assam",
    "Bihar",
    "Dadra and Nagar Haveli and Daman and Diu",
    "Goa",
    "Haryana",
    "Madhya Pradesh",
    "Odisha",
    "Tamil Nadu",
    "Telangana",
  ],
  green: [
    "Andhra Pradesh",
    "Chandigarh",
    "Delhi",
    "Jammu and Kashmir",
    "Jharkhand",
    "Kerala",
    "Lakshadweep",
    "Maharashtra",
    "Meghalaya",
    "Mizoram",
    "Nagaland",
    "Rajasthan",
    "Sikkim",
    "Uttarakhand",
  ],
  yellow: [
    "Chhattisgarh",
    "Himachal Pradesh",
  ],
};

export const STATE_COLOR = Object.fromEntries(
  Object.entries(GROUPS).flatMap(([color, names]) => names.map((name) => [name, color]))
);
