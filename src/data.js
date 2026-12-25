import { decemberWorks } from "./decemberWorks.js";
import { photoMetadata } from "./photoMetadata.js";

export const chapters = [
  {
    id: "distance",
    number: "01",
    title: "远方的尺度",
    english: "A measure of distance",
    note: "光线把地形拉远，人被放进风景里重新测量。",
    works: [
      { src: "/photos/01-highland.jpg", alt: "丽江云雾下的高地山路", altEn: "A highland road beneath the clouds in Lijiang", caption: "山路把人群缩成散落的逗号。", captionEn: "The mountain road turns the crowd into scattered commas.", place: "Lijiang" },
    ],
  },
  {
    id: "city",
    number: "02",
    title: "城市是个剧场",
    english: "The city performs",
    note: "日常只需要一点偶然，就会开始自己表演。",
    works: [
      { src: "/photos/06-guards.jpg", alt: "哥本哈根建筑入口的两名卫兵", altEn: "Two guards at the entrance of a building in Copenhagen", caption: "两个人站得笔直，时间从旁边经过。", captionEn: "They stand perfectly still while time passes beside them.", place: "Copenhagen" },
    ],
  },
  {
    id: "afterlight",
    number: "03",
    title: "光之后",
    english: "After the light",
    note: "当天色暗下来，颜色和声音开始慢一拍。",
    works: [
      { src: "/photos/10-beach-bird.jpg", alt: "波尔蒂芒海滩上的孩子、飞鸟与海浪", altEn: "Children, a bird, and waves on a beach in Portimão", caption: "海浪退场前，先把笑声留在岸边。", captionEn: "Before retreating, the waves leave the laughter on the shore.", place: "Portimão" },
      { src: "/photos/11-rainy-blue.jpg", alt: "雨夜中的街道与路灯", altEn: "A street and lamplight on a rainy night", caption: "雨夜把城市冲洗成另一种蓝。", captionEn: "The rainy night washes the city into another shade of blue.", place: "Zürich" },
      { src: "/photos/12-waterfront-night.jpg", alt: "蓝调夜色中的水岸灯火", altEn: "Waterfront lights in the blue hour", caption: "灯火掉进水里，晚归的人便有了方向。", captionEn: "Lights fall into the water and guide those returning late.", place: "Zürich" },
    ],
  },
  {
    id: "found-on-the-way",
    number: "04",
    title: "途中拾得",
    english: "Found along the way",
    note: "旅途中没有被安排的瞬间，反而最先留下来。",
    works: [
      ...decemberWorks,
      { src: "/photos/13-como-red-house.jpg?v=20261001-1847", alt: "湖边红房子、树影与远山", altEn: "A red lakeside house, tree shadows, and distant mountains", caption: "红房子靠在山脚，湖水把夏天推回岸边。", captionEn: "The red house rests at the foot of the mountain as the lake carries summer back to shore.", place: "Lago di Como" },
      { src: "/photos/15-liguria-beach-couple.jpg?v=20261001-1847", alt: "卵石海滩上晒太阳的老年夫妇", altEn: "An older couple sunbathing on a pebble beach", caption: "海浪忙着抵达，他们只负责晒太阳。", captionEn: "The waves keep arriving; all they have to do is lie in the sun.", place: "Genova" },
      { src: "/photos/17-rodin-thinker.jpg?v=20261001-1847", alt: "罗丹博物馆花园里的思想者雕像", altEn: "The Thinker in the garden of the Musée Rodin", caption: "沉思被树篱围住，问题仍然通向天空。", captionEn: "Thought is enclosed by hedges, but the question still opens onto the sky.", place: "Paris · Musée Rodin" },
      { src: "/photos/18-rodin-garden.jpg?v=20261001-1847", alt: "罗丹博物馆花园、建筑与雕塑", altEn: "The garden, building, and sculpture at the Musée Rodin", caption: "花园把建筑摆正，雕塑偏要打破对称。", captionEn: "The garden sets the building straight; the sculpture insists on breaking the symmetry.", place: "Paris · Musée Rodin" },
      { src: "/photos/20-lisbon-bubbles.jpg?v=20261001-1847", alt: "里斯本广场上围着泡泡艺人的孩子", altEn: "Children gathered around a bubble performer in Lisbon", caption: "一根细杆，把整个广场吹进了童年。", captionEn: "With one slender wand, the whole square is blown back into childhood.", place: "Lisboa" },
      { src: "/photos/21-algarve-rocks.jpg?v=20261001-1847", alt: "波尔蒂芒海滩高耸岩壁间的行人", altEn: "Walkers between towering cliffs on a beach in Portimão", caption: "岩壁让出一条缝，阳光刚好从那里经过。", captionEn: "The cliffs leave a narrow opening, just wide enough for the sunlight to pass through.", place: "Portimão" },
      { src: "/photos/22-restaurant-cat.jpg?v=20261001-1847", alt: "餐厅桌椅之间散步的猫", altEn: "A cat walking between tables and chairs in a restaurant", caption: "午餐还没上桌，巡视已经开始。", captionEn: "Lunch has not arrived, but the inspection has already begun.", place: "Portimão" },
      { src: "/photos/23-genova-rail-bridge.jpg?v=20261001-1847", alt: "蓝天下的铁路桥、路灯与云", altEn: "A railway bridge, streetlights, and clouds beneath a blue sky", caption: "桥、灯和云，在蓝色里各占一层。", captionEn: "Bridge, lamps, and clouds each take a layer of the blue.", place: "Genova" },
      { src: "/photos/24-liguria-sea-street.jpg?v=20261001-1847", alt: "索里通向大海的坡道、松树与红色汽车", altEn: "A sloping street, pine trees, and a red car by the sea in Sori", caption: "坡道一路向海，红色小车先抵达。", captionEn: "The road slopes toward the sea; the little red car arrives first.", place: "Sori" },
      { src: "/photos/27-paris-fountain.jpg?v=20261001-1847", alt: "巴黎历史喷泉与停在台阶上的鸽子", altEn: "A historic Paris fountain with pigeons on its steps", caption: "鸽子占领喷泉，历史只好暂时退后。", captionEn: "The pigeons occupy the fountain, and history steps aside for a moment.", place: "Paris" },
      { src: "/photos/28-zurich-grossmunster.jpg?v=20261001-1847", alt: "苏黎世屋顶与大教堂双塔", altEn: "Zurich rooftops and the twin towers of the Grossmünster", caption: "双塔站在云前，城市把屋顶一层层展开。", captionEn: "The twin towers stand before the clouds as the city unfolds its rooftops layer by layer.", place: "Zürich" },
      { src: "/photos/29-vienna-phone-booth.jpg", alt: "贴满贴纸与涂鸦的红色电话亭", altEn: "A red phone booth covered in stickers and graffiti", caption: "贴纸一层层覆盖上去，电话亭开始替街道保存口音。", captionEn: "Stickers gather layer by layer until the phone booth begins preserving the street's many accents.", place: "Vienna" },
      { src: "/photos/30-lisbon-color-houses.jpg?v=20261002-fixed", alt: "蓝天下树林后方的彩色房屋", altEn: "Colorful houses rising behind trees beneath a blue sky", caption: "彩色房子站在树后，把正午晒得更亮。", captionEn: "The colorful houses rise behind the trees, making noon look even brighter.", place: "Lisboa" },
      { src: "/photos/32-lijiang-meadow.jpg", alt: "云雾雪山下的草地、房屋与行人", altEn: "A meadow, houses, and walkers beneath cloud-covered mountains", caption: "雪山把云留在肩头，草地把路慢慢铺开。", captionEn: "The mountains hold the clouds on their shoulders as the meadow slowly unfolds the road.", place: "Lijiang" },
      { src: "/photos/33-macau-street.jpg", alt: "澳门老城区高楼之间的街道与车辆", altEn: "Cars on a street between tall residential buildings in old Macau", caption: "楼房向街道挤近，只给天空留下一条窄缝。", captionEn: "The buildings press toward the street, leaving only a narrow strip of sky.", place: "Macau" },
    ],
  },
];

const placesZh = {
  Amsterdam: "阿姆斯特丹",
  Barcelona: "巴塞罗那",
  Budapest: "布达佩斯",
  Copenhagen: "哥本哈根",
  Genova: "热那亚",
  Hangzhou: "杭州",
  "Lago di Como": "科莫湖",
  Lijiang: "丽江",
  Lisboa: "里斯本",
  Lugano: "卢加诺",
  Macau: "澳门",
  Milano: "米兰",
  Paris: "巴黎",
  "Paris · Montmartre": "巴黎 · 蒙马特",
  "Paris · Musée Rodin": "巴黎 · 罗丹博物馆",
  "Portimão": "波尔蒂芒",
  Seoul: "首尔",
  Sori: "索里",
  "St. Moritz": "圣莫里茨",
  Stockholm: "斯德哥尔摩",
  Torino: "都灵",
  Vienna: "维也纳",
  "Zürich": "苏黎世",
};

const worksById = new Map(chapters.flatMap((chapter) => chapter.works.map((work) => {
  const id = work.src.split("/").at(-1).split(".")[0];
  const [width, height, captureYear] = photoMetadata[id] ?? [];
  return [id, {
    ...work, id, width, height, captureYear, year: captureYear ?? 2026,
    chapter: chapter.title,
    chapterEn: chapter.english,
    placeZh: placesZh[work.place],
  }];
})));

// Keep these numbers stable while Jiayue reviews locations in the lightbox.
const lightboxOrder = [
  "20-lisbon-bubbles", "15-liguria-beach-couple", "december-02", "december-26", "11-rainy-blue",
  "december-22", "december-30", "22-restaurant-cat", "december-03", "13-como-red-house", "december-11",
  "december-04", "12-waterfront-night", "december-20", "december-25", "06-guards", "december-32", "december-39",
  "18-rodin-garden", "december-33", "december-36", "32-lijiang-meadow", "december-28", "december-19",
  "27-paris-fountain", "december-15", "01-highland", "december-09", "december-01", "december-38", "28-zurich-grossmunster",
  "december-27", "december-08", "10-beach-bird", "december-10", "23-genova-rail-bridge", "december-31",
  "december-17", "21-algarve-rocks", "december-07", "17-rodin-thinker", "december-16",
  "29-vienna-phone-booth", "december-13", "december-05", "december-21",
  "33-macau-street", "december-23", "24-liguria-sea-street", "december-35", "december-29",
  "december-06", "december-37", "december-18", "30-lisbon-color-houses", "december-24", "december-12",
];

const orderedIds = new Set(lightboxOrder);
export const allWorks = [
  ...lightboxOrder.map((id) => worksById.get(id)).filter(Boolean),
  ...Array.from(worksById, ([id, work]) => (orderedIds.has(id) ? null : work)).filter(Boolean),
];

const exhibitionLocationById = {
  "24-liguria-sea-street": "Genova",
};
const locationGroups = new Map();
for (const work of allWorks) {
  const city = exhibitionLocationById[work.id] ?? work.place.split(" · ")[0];
  if (!locationGroups.has(city)) {
    locationGroups.set(city, { city, cityZh: placesZh[city], works: [] });
  }
  locationGroups.get(city).works.push(work);
}

const parisWorks = locationGroups.get("Paris")?.works ?? [];
const thinkerIndex = parisWorks.findIndex(({ id }) => id === "17-rodin-thinker");
const gardenIndex = parisWorks.findIndex(({ id }) => id === "18-rodin-garden");
if (thinkerIndex >= 0 && gardenIndex >= 0 && thinkerIndex !== gardenIndex - 1) {
  const [thinker] = parisWorks.splice(thinkerIndex, 1);
  parisWorks.splice(gardenIndex - Number(thinkerIndex < gardenIndex), 0, thinker);
}

const coverLocation = "Portimão";
export const exhibitionGroups = [...locationGroups.values()].sort((a, b) => {
  if (a.city === coverLocation) return -1;
  if (b.city === coverLocation) return 1;
  return a.city.localeCompare(b.city, "en");
});
export const exhibitionWorks = exhibitionGroups.flatMap(({ works }) => works);
