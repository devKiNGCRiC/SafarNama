// The six seasons of the Indian year. `from` is the usual start, [month, day]; the calendar varies a little by region.
export const RITUS = [
  { hindi: "वसंत", name: "Vasant", season: "Spring", from: [3, 15], months: "Mid-March to mid-May", text: "Rhododendrons flame across the hills." },
  { hindi: "ग्रीष्म", name: "Grishma", season: "Summer", from: [5, 15], months: "Mid-May to mid-July", text: "The plains bake, and the high passes to Spiti and Ladakh open." },
  { hindi: "वर्षा", name: "Varsha", season: "Monsoon", from: [7, 15], months: "Mid-July to mid-September", text: "Meghalaya's waterfalls roar. The Valley of Flowers blooms." },
  { hindi: "शरद", name: "Sharad", season: "Autumn", from: [9, 15], months: "Mid-September to mid-November", text: "Washed skies, sharp peaks and the festival months." },
  { hindi: "हेमंत", name: "Hemant", season: "Winter", from: [11, 15], months: "Mid-November to mid-January", text: "Cool desert nights, and the Hornbill Festival in Nagaland." },
  { hindi: "शिशिर", name: "Shishir", season: "Winter", from: [1, 15], months: "Mid-January to mid-March", text: "Snow in the mountains, easy days by the sea." },
];

export function rituOn(date = new Date()) {
  const day = (date.getMonth() + 1) * 100 + date.getDate();
  const byStart = [...RITUS].sort((a, b) => a.from[0] - b.from[0]);
  return byStart.filter((r) => r.from[0] * 100 + r.from[1] <= day).pop() || RITUS[4]; // before 15 January it is still Hemant
}
