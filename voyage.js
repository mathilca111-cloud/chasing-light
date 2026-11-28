const chapters = [
  {
    title: "信仰的起点", theme: "海上守护神：海神守护，浪尖上的灵魂慰藉",
    stops: [0, 1],
    copy: "在广州，从南海神庙的遣船仪式出发，借一场宋风行船宴体会古人的出海礼俗。抵达新加坡后，循着妈祖信俗的传播，回望海上贸易与南洋文化的联系。"
  },
  {
    title: "失落文明的追寻", theme: "从古代贸易到亚特兰蒂斯的传说",
    stops: [1, 2, 3, 4, 5],
    copy: "由亚喀巴和塞得港进入红海与地中海的贸易故事。在圣托里尼，循火山遗址探访米诺斯文明。到了比雷埃夫斯，从希腊神话与古代文学回看亚特兰蒂斯的传说。"
  },
  {
    title: "极地探险与文化交响", theme: "沿古老航海图一路向北，在峡湾与火山岛之间听见欧洲海港的回声",
    stops: [5, 6, 7, 8, 9],
    copy: "从马拉加到波尔图，沿航海技术与海洋地质的线索进入大西洋。由波尔图向北直航卑尔根，寻访挪威峡湾与维京海路，再到雷克雅未克探索冰岛火山。"
  },
  {
    title: "新世界的文化对话", theme: "从古代神话到现代海洋探索",
    stops: [9, 10],
    copy: "从雷克雅未克横渡大西洋，抵达纽约。横渡期间在船上认识纽约海港。抵达后办理离船手续，行程到此结束。"
  }
];

const portNames = [...document.querySelectorAll(".ports li")].map(item => item.textContent);
const points = [
  [553,137],[528,177],[411,131],[399,123],[389,112],[386,106],
  [309,113],[300,103],[337,63],[277,52],[168,107]
];
const legs = [
  [[560,150]], [[483,195],[436,186],[419,153]], [], [], [], [[345,114]],
  [[298,116]], [[294,93],[311,82],[329,74]],
  [[322,48]], [[240,63],[201,81]]
];

const mapWorld = document.getElementById("map-world");
mapWorld.append(document.querySelector(".coastlines path").cloneNode());
const trail = document.getElementById("map-trail");

function routeTo(index) {
  const course = [points[0]];
  for (let stop = 1; stop <= index; stop++) course.push(...legs[stop - 1], points[stop]);
  return course.map(([x, y], i) => (i ? "L" : "M") + x + " " + y).join(" ");
}

document.getElementById("map-route").setAttribute("d", routeTo(points.length - 1));
const dots = points.map(([x,y]) => {
  const dot = document.createElementNS("http://www.w3.org/2000/svg","circle");
  dot.setAttribute("cx",x);
  dot.setAttribute("cy",y);
  document.getElementById("map-ports").append(dot);
  return dot;
});

function selectPort(index) {
  dots.forEach((dot, i) => dot.classList.toggle("current", i === index));
  document.querySelectorAll("[data-port]").forEach(button => {
    button.setAttribute("aria-pressed", String(Number(button.dataset.port) === index));
  });
  document.getElementById("map-stop").textContent = document.documentElement.lang === "en" ? englishCopy[portNames[index]] : portNames[index];
  trail.setAttribute("d", routeTo(index));
  trail.style.animation = "none";
  trail.getBoundingClientRect();
  trail.style.removeProperty("animation");
}

function portButton(index) {
  const button = document.createElement("button");
  button.type = "button";
  button.dataset.port = index;
  button.textContent = portNames[index];
  button.addEventListener("click", () => {
    selectPort(index);
    const station = document.getElementById("station-" + index);
    station.open = true;
    station.scrollIntoView({ block: "start" });
    station.querySelector("summary").focus({ preventScroll: true });
  });
  return button;
}

document.querySelectorAll(".ports li").forEach((item,i) => item.replaceChildren(portButton(i)));
const chapterList = document.getElementById("chapters");
const renderedStops = new Set();

const venues = ["南海祈风厅", "市舶宴厅", "逐光大剧场", "天福民俗馆",
  "海神幻映厅", "深蓝实验室", "星盘推演室", "水手工坊"];

function activityTable(agenda) {
  const scheduled = agenda.filter(([, title, , venue]) => Number.isInteger(venue) || title === "安全演练");
  const times = [...new Set(scheduled.map(([time]) => time))];
  const wrapper = document.createElement("div");
  wrapper.className = "activity-scroll";
  wrapper.tabIndex = 0;
  wrapper.setAttribute("role", "region");
  wrapper.setAttribute("aria-label", "公共活动表，可横向滚动");

  const table = document.createElement("table");
  table.className = "activity-table";
  table.createCaption().textContent = "公共活动表";
  const header = table.createTHead().insertRow();
  for (const name of ["时间", ...venues]) {
    const cell = document.createElement("th");
    cell.scope = "col";
    cell.textContent = name;
    header.append(cell);
  }
  const body = table.createTBody();
  for (const time of times) {
    const row = body.insertRow();
    const label = document.createElement("th");
    label.scope = "row";
    label.textContent = time;
    row.append(label);
    if (scheduled.some(entry => entry[0] === time && entry[1] === "安全演练")) {
      const cell = row.insertCell();
      cell.colSpan = venues.length;
      cell.className = "drill-title";
      cell.textContent = "全船安全演练（全体乘客必须参加）";
      continue;
    }
    venues.forEach((_, venue) => {
      const activities = scheduled.filter(entry => entry[0] === time && entry[3] === venue);
      const cell = row.insertCell();
      cell.textContent = activities.map(([, title]) => {
        const venuePrefix = venues[venue] + " · ";
        return title.startsWith(venuePrefix) ? title.slice(venuePrefix.length) : title;
      }).join("、") || "—";
      const comedy = activities.find(([, title]) => title.startsWith("脱口秀 · "));
      if (comedy) cell.title = comedy[2];
      cell.classList.toggle("has-activity", activities.length > 0);
    });
  }
  wrapper.append(table);
  return wrapper;
}

let cinemaNight = 0;
let comedyShow = 0;
const keepsakeSessions = new Set();
let stargazingDay = 0;
let seaThemeIndex = 0;

function collapsibleSchedule(slots) {
  const schedule = document.createElement("details");
  schedule.className = "day-schedule";
  const label = document.createElement("summary");
  label.textContent = "完整活动表";
  schedule.append(label, activityTable(slots));
  const skyLesson = slots.find(([, title]) => title === "星盘推演室 · 星河夜课");
  if (skyLesson) {
    const skyNote = document.createElement("p");
    skyNote.className = "sky-note";
    skyNote.textContent = skyLesson[2];
    schedule.append(skyNote);
  }
  return schedule;
}

function scheduleCulture(slots, station, dayNumber, seaDay) {
  const route = seriesRoutes[seriesIndexForDay(dayNumber)];
  const [exhibit, popUp, singer] = route.events[(dayNumber - 1) % route.events.length];
  const firstLeg = station === 0;
  if (firstLeg && seaDay && !slots.some(slot => slot[1] === "妈祖信仰展 · 出海的人，盼归的家")) {
    slots.push(["09:30–17:30", "妈祖信仰展 · 出海的人，盼归的家", "", 3, { tableOnly: true }]);
  }
  if (firstLeg) {
    slots.push(["18:45–19:30", "簪花与海愿 · 饰品手作",
      "以展中浔埔簪花围与海上祈愿为灵感，制作、试戴发簪和小饰品。成品可现场选购。", 3, { tableOnly: dayNumber !== 1 }]);
  }
  if (station === 1 && (dayNumber === 6 || (seaDay && dayNumber <= 8))) {
    const [title, copy] = southeastAsianBeliefs[dayNumber - 6];
    slots.push([seaDay ? "10:30–11:10" : "17:45–18:25", title, copy, 3]);
  }
  if (!firstLeg || seaDay) {
    slots.push([seaDay ? "11:40–12:20" : "17:00–17:40", exhibit, "", 3, { tableOnly: true }]);
  }
  if (seaDay) {
    slots.push(["14:00–15:30", "船上模拟科考室 · 仪器体验",
      "看采水器、深度与盐度仪的模型演示，体验模拟采样。", 5, { tableOnly: true }]);
  }
  slots.push([seaDay ? "13:10–13:55" : "18:30–19:00", popUp, "", 7, { tableOnly: true }]);
  slots.push(["20:30–21:15", singer, "", 0, { tableOnly: true }]);
  if (station === 1) {
    slots.push(["17:00–17:30", "南洋午后 · 原声驻唱", "", 0, { tableOnly: true }],
      ["18:30–19:00", "海峡点歌时段 · 驻唱", "", 0, { tableOnly: true }]);
  }
  slots.push(["21:30–23:00", "逐浪夜场 · DJ 舞池派对", "", 0, { tableOnly: true }]);

  const theater = slots.filter(slot => slot[3] === 2);
  const farewell = dayNumber === 3;
  if (farewell) {
    slots.push(["18:45–19:25", "海峡欢送会",
      "客舱服务代表与本航程演职人员同台表演，向即将在新加坡结束旅程的乘客道别。", 0]);
  }
  const main = farewell ? ["", "《鼓起珠江》· 岭南鼓乐与身段", "", 2]
    : theater.at(-1) || ["", exhibit + " · 舞台专场", "", 2];
  for (const show of theater) {
    if (show !== main) {
      show[3] = 0;
      if (show[0].startsWith("20:")) show[0] = "17:45–18:15";
    }
  }
  const mainIndex = slots.indexOf(main);
  if (mainIndex >= 0) slots.splice(mainIndex, 1);
  const [, title, copy, venue, options] = main;
  slots.push(["19:30–20:15", title, copy, venue, options],
    ["21:30–22:15", title, "", venue, { tableOnly: true }]);
}

function shoreChoices(station, teamTitle, teamCopy, transfer = false, finalDay = false) {
  const [morningOne, morningTwo, afternoon, eveningOne, eveningTwo] = shoreActivityChoices[station];
  const choices = [
    ["上午", transfer ? "酒店退房与返船接驳；等候期间可" + morningOne + "或" + morningTwo + "，按集合时间返回。" :
      morningOne + " 或 " + morningTwo + "。抵港后有开放时间时参加。"]
  ];
  if (!transfer) {
    choices.push(["下午", teamTitle + "。 " + teamCopy + " 也可选择" + afternoon + "。"],
      ["晚间", finalDay ? "按集合时间返船。" : eveningOne + "，也可" + eveningTwo + "。"]);
  }
  const list = document.createElement("dl");
  list.className = "shore-choices";
  for (const [period, copy] of choices) {
    const label = document.createElement("dt");
    const description = document.createElement("dd");
    label.textContent = period;
    description.textContent = copy;
    list.append(label, description);
  }
  return list;
}

function addParallelOptions(slots, packageIndex, dayNumber, stationIndex, afternoonSlot, partialDay) {
  const choices = activityChoices[packageIndex];
  const selection = stationIndex >= 2
    ? Math.max(0, stationIndex - seriesRoutes[packageIndex].start - 1) + dayNumber
    : dayNumber - seriesDepartureDays[packageIndex];
  const [morningShow, morningWorkshop, afternoonScreening, eveningGallery] =
    choices[selection % choices.length];
  const short = { tableOnly: true };
  if (!partialDay) {
    slots.push(["10:30–11:15", morningShow, "", 0, short],
      ["10:30–11:15", morningWorkshop, "", 7, short]);
  }
  slots.push([afternoonSlot, afternoonScreening, "", 4, short],
    ["19:30–20:15", eveningGallery, "", 3, short]);
}

function drillNotice(time) {
  const notice = document.createElement("p");
  notice.className = "drill-time";
  notice.textContent = time + " · 全船安全演练（全体乘客必须参加）";
  return notice;
}

function scheduleGroup(label, days, firstDay = 1, { seaDay = false, cinema = true, stationIndex } = {}) {
  const group = document.createElement("section");
  group.className = "schedule-group";
  const heading = document.createElement("h5");
  heading.textContent = label;
  const list = document.createElement("ol");
  days.forEach(([title, story, agenda, activityVenue, options], index) => {
    const day = document.createElement("li");
    const dayNumber = firstDay + index;
    day.id = "voyage-day-" + dayNumber;
    const atSea = seaDay && !options?.returnToShip;
    const name = document.createElement("strong");
    if (atSea) {
      const [theme, themeEnglish] = seaDayThemes[seaThemeIndex++ % seaDayThemes.length];
      name.textContent = "第 " + dayNumber + " 天 · " + theme;
      englishCopy[name.textContent] = "Day " + dayNumber + " · " + themeEnglish;
      if (title === "海上补给与远航生活") {
        title = theme;
        englishCopy["海路小讲堂 · " + theme] = "Navigator’s talk · " + themeEnglish;
      }
    } else {
      name.textContent = "第 " + dayNumber + " 天 · " + title;
    }
    day.append(name);
    if (story) {
      const description = document.createElement("p");
      description.textContent = story;
      day.append(description);
    }
    if (options?.endsJourney) {
      list.append(day);
      return;
    }
    const packageIndex = seriesIndexForDay(dayNumber);
    const departure = dayNumber === seriesDepartureDays[packageIndex];
    const drillTime = packageIndex === 0 ? "15:30–16:30" : "16:30–17:30";
    const drillSlot = [drillTime, "安全演练", "请按船方指引前往集合站，续航旅客也须参加。"];
    const amoc = stationIndex === 8 && seaDay && index === days.length - 1;
    const [teamTitle, teamCopy] = amoc
      ? ["彩线上的大西洋环流", "用桌面挡板代表大陆与海底地形。红线代表向北输送的暖表层水，蓝线代表向南回流的深层水。每种颜色只能穿过匹配的通道，接起来看看 AMOC 如何把大西洋南北两端连在一起。"]
      : teamChallenges[packageIndex][dayNumber - seriesDepartureDays[packageIndex]];
    if (options?.shoreOnly) {
      day.append(shoreChoices(stationIndex, teamTitle, teamCopy, departure, options.finalDay));
      if (departure) day.append(drillNotice(drillTime), activityTable([drillSlot]));
      list.append(day);
      return;
    }
    const transfer = options?.returnToShip || dayNumber === 6;
    if (transfer) day.append(shoreChoices(stationIndex, teamTitle, teamCopy, true));
    let slots = (agenda || []).map(slot => [...slot]);
    const afternoonSlot = dayNumber === 1 ? "14:30–15:30" : transfer ? "16:30–17:15" : "15:30–16:15";
    if (dayNumber === 1) {
      const kickoff = slots.find(([, title]) => title === "一帆风顺");
      kickoff[1] = teamTitle;
      kickoff[2] += " " + teamCopy;
    } else {
      slots.push([afternoonSlot, teamTitle, "", 7, { tableOnly: true }]);
    }
    const rotation = stationIndex === 1 && seaDay ? singaporePassage : regionalPrograms[stationIndex];
    const local = rotation?.[index % rotation.length];
    if (local && (seaDay || stationIndex >= 2)) {
      const [market, , workshop, show] = local;
      if (seaDay && !options?.returnToShip) {
        slots.push(["09:30–11:30", market, "", 1, { tableOnly: true }]);
        slots.push(["14:00–15:00", workshop, "", 7, { tableOnly: true }]);
        slots.push(["13:55–14:30", "海路小讲堂 · " + title,
          story || "用航线地图、图片或模型串起今天的海上主题。", 3, { tableOnly: true }]);
      } else {
        slots.push(["17:30–19:00", market, "", 1, { tableOnly: true }]);
      }
      slots.push(["19:40–20:25", show, "", 2, { tableOnly: index !== 0 }]);
    }
    if (stationIndex === 0 && seaDay) {
      const show = dimSumShows[index];
      slots.push(["09:00–12:00", "广式早茶与" + show,
        "在市舶宴厅体验广式早茶，席间欣赏粤剧" + show + "选段。", 1]);
    }
    if (seaDay) slots.push(["16:45–17:30", "海上风味课", "", 1, { tableOnly: true }]);
    if (!agenda && seaDay && story && Number.isInteger(activityVenue)) {
      slots.push(["17:45–18:15", title, "", activityVenue, { tableOnly: true }]);
    }
    if (cinema) {
      const film = oceanCinema.titles[cinemaNight++ % oceanCinema.titles.length];
      slots.push([oceanCinema.time, film ? "放映 · " + film : "影片待公布",
        "", oceanCinema.venue, { tableOnly: true }]);
    }
    if (seaDay || firstDay + index === 1) {
      const lesson = stargazingDay++;
      const storyOfTheDay = stargazing.stories[lesson];
      const skyLore = stationIndex === 1 ? local?.[4] :
        stargazing.skyLore[lesson] || (seaDay
          ? "今夜星图 · " + ["北斗与仙后座：用两组亮星练习辨北。", "猎户腰带：用三颗亮星在星图上找参宿。", "银河渡口：从天津四比较中西星图。", "飞马座：借四边形认识秋季夜空。", "南十字座：用星图练习辨南并核对可见纬度。", "月相记事：画出月面的明暗，比较今夜和前一晚。"][lesson % 6]
          : "");
      slots.push([stargazing.time, "星盘推演室 · 星河夜课",
        "天文学家现场教学，带大家辨认亮星、星座与方向。随后以奇幻灯光演绎星象与古代航海的故事。今日小故事 " + (storyOfTheDay || "待公布。") + (skyLore ? " " + skyLore : ""), stargazing.venue]);
    }
    if (!slots.some(([, title]) => title === "骁勇之士")) {
      const session = dayNumber === 1 ? "14:30–18:00" : (dayNumber === 6 || options?.returnToShip) ? "16:00–18:00" : "10:00–18:00";
      slots.push([session, "骁勇之士", "", 6, { tableOnly: true }]);
    }
    if (seaDay && !transfer && !keepsakeSessions.has(packageIndex)) {
      keepsakeSessions.add(packageIndex);
      slots.push(["17:30–18:00", "横渡约定",
        "在逐光舸公众号的「横渡约定」栏目上传自己的旅途照片和心得。每段航程都可投稿一次。所选行程结束时，逐光舸会将旅客的投稿制成专属纪念品赠送。", 7]);
    }
    scheduleCulture(slots, stationIndex, dayNumber, seaDay && !options?.returnToShip);
    addParallelOptions(slots, packageIndex, dayNumber, stationIndex, afternoonSlot, transfer || dayNumber === 1);
    const lab = labPrograms[packageIndex];
    const program = lab[(dayNumber - seriesDepartureDays[packageIndex]) % lab.length];
    if (!transfer && dayNumber !== 1) slots.push(["15:30–16:20", program[0], "", 5, { tableOnly: true }]);
    slots.push(["16:30–17:30", program[1], "", 5, { tableOnly: true }]);
    const comedy = comedyTopics[comedyShow % comedyTopics.length];
    comedyShow++;
    const comedyTime = dayNumber === 1 ? "19:00–19:40" : "16:30–17:00";
    slots.push([comedyTime, "脱口秀 · " + comedy, "本场由第 " + comedyShow + " 位轮值演员登台。", 0, { tableOnly: true }]);
    if (departure) {
      const [start, end] = drillTime.split("–");
      slots = slots.filter(([time]) => {
        const range = time.match(/^(\d{2}:\d{2})–(\d{2}:\d{2})$/);
        return !range || range[2] <= start || range[1] >= end;
      });
      slots.push(drillSlot);
    }
    slots.sort(([left], [right]) => {
      const order = time => time.startsWith("登船前") ? 0 : time.startsWith("14:30 前") ? 1 : 2;
      return order(left) - order(right) || left.localeCompare(right, "zh-CN", { numeric: true });
    });
    if (slots.length) {
      const timeline = document.createElement("dl");
      timeline.className = "day-agenda";
      let highlights = slots.filter(entry => !entry[4]?.tableOnly && entry[1] !== "星盘推演室 · 星河夜课");
      if (atSea) {
        const show = slots.find(entry => entry[3] === 2 && entry[0] === "19:30–20:15");
        highlights = highlights.filter(entry => entry !== show).slice(0, show ? 1 : 2);
        if (show) highlights.push(show);
      }
      highlights.forEach(([, title, activity]) => {
        const slot = document.createElement("dt");
        slot.textContent = title;
        slot.className = "agenda-label";
        const detail = document.createElement("dd");
        const activityName = document.createElement("strong");
        activityName.textContent = title;
        if (title === "安全演练") activityName.classList.add("drill-title");
        detail.append(activityName);
        if (activity) {
          const [description, source] = activity.split("\n");
          const activityDescription = document.createElement("span");
          activityDescription.textContent = description;
          detail.append(activityDescription);
          if (source) {
            const attribution = document.createElement("small");
            attribution.className = "activity-source";
            attribution.textContent = source;
            detail.append(attribution);
          }
        }
        timeline.append(slot, detail);
      });
      day.append(timeline, collapsibleSchedule(slots));
      if (departure) day.insertBefore(drillNotice(drillTime), timeline);
    }
    list.append(day);
  });
  group.append(heading, list);
  return group;
}

let nextPortDay = 1;
const portDays = dailyPlan.map(plan => {
  const firstDay = nextPortDay;
  nextPortDay += (plan.port?.length || 0) + (plan.sea?.length || 0);
  return firstDay;
});
const seriesDepartureDays = seriesRoutes.map(({ start }) => portDays[start] + dailyPlan[start].port.length - 1);

function seriesIndexForDay(day) {
  return seriesDepartureDays.findLastIndex(departure => departure <= day);
}

const passageRows = document.getElementById("passage-rows");
passagePlan.forEach((_, index) => {
  const row = passageRows.insertRow();
  const heading = document.createElement("th");
  heading.scope = "row";
  const passageLink = document.createElement("a");
  passageLink.href = "#passage-" + index;
  passageLink.textContent = portNames[index] + " → " + portNames[index + 1];
  heading.append(passageLink);
  row.append(heading);
  const departureDay = portDays[index] + dailyPlan[index].port.length - 1 + (dailyPlan[index].sea?.[0]?.[4]?.returnToShip ? 1 : 0);
  row.insertCell().textContent = "第 " + departureDay + "–" + portDays[index + 1] + " 天";
  const daysAtSea = dailyPlan[index].sea?.length || 0;
  row.insertCell().textContent = daysAtSea ? daysAtSea + " 个海上日" : "夜间航行";
});
const fareRows = document.getElementById("fare-rows");
seriesRoutes.forEach(({ start, end, inside, ocean }, index) => {
  const row = fareRows.insertRow();
  const heading = document.createElement("th");
  heading.scope = "row";
  heading.textContent = (index + 1) + " · " + portNames[start] + " → " + portNames[end];
  row.append(heading);
  const departureDay = seriesDepartureDays[index];
  row.insertCell().textContent = "第 " + departureDay + "–" + portDays[end] + " 天";
  row.insertCell().textContent = "US$" + inside.toLocaleString("en-US");
  row.insertCell().textContent = "US$" + ocean.toLocaleString("en-US");
});
const finalRow = passageRows.insertRow();
finalRow.insertCell().textContent = "纽约 · 航程结束";
finalRow.insertCell().textContent = "第 " + portDays.at(-1) + " 天";
finalRow.insertCell().textContent = "靠港后离船，自由解散";

function stationDetails(index) {
  const plan = dailyPlan[index];
  const station = document.createElement("details");
  station.className = "station";
  station.id = "station-" + index;
  const title = document.createElement("summary");
  title.textContent = portNames[index];
  station.append(title);
  if (index === 0) station.open = true;
  if (plan.focus) {
    const focus = document.createElement("p");
    focus.textContent = plan.focus;
    station.append(focus);
  }
  if (index > 0) {
    const incoming = document.createElement("a");
    incoming.className = "incoming-passage";
    incoming.href = "#passage-" + (index - 1);
    incoming.textContent = "查看抵港前的海上日程";
    station.append(incoming);
  }
  if (plan.port) {
    const label = index === 0 ? "登船日 · 广州" : plan.port[0][4]?.endsJourney ? "终点 · 纽约" : "港口停留 · " + plan.port.length + " 天";
    station.append(scheduleGroup(label, plan.port, portDays[index], { cinema: index !== 0, stationIndex: index }));
  } else {
    const unknown = document.createElement("p");
    unknown.textContent = "停留天数以出发通知为准。";
    station.append(unknown);
  }
  station.addEventListener("toggle", () => {
    if (station.open) selectPort(index);
  });
  return station;
}

function passageSchedule(index) {
  const plan = dailyPlan[index];
  const leg = portNames[index] + " → " + portNames[index + 1];
  let group;
  if (plan.sea?.length) {
    const label = leg + " · 海上航行 " + (plan.approximate ? "约 " : "") + plan.sea.length + " 天";
    group = scheduleGroup(label, plan.sea, portDays[index] + plan.port.length, { seaDay: true, stationIndex: index });
  } else {
    group = document.createElement("section");
    group.className = "schedule-group";
    const heading = document.createElement("h5");
    heading.textContent = leg + " · 夜间航行";
    const description = document.createElement("p");
    description.textContent = "第 33 天下午从圣托里尼返船，当晚可参加希腊港城风味晚餐和雷贝蒂科歌曲导赏。邮轮夜间横越爱琴海，第 34 天抵达比雷埃夫斯。";
    const eveningLink = document.createElement("a");
    eveningLink.href = "#voyage-day-" + (portDays[index + 1] - 1);
    eveningLink.textContent = "查看离港日晚间活动";
    eveningLink.addEventListener("click", () => {
      const day = document.querySelector(eveningLink.hash);
      day.closest(".station").open = true;
      day.querySelector(".day-schedule").open = true;
    });
    group.append(heading, description, eveningLink);
  }
  group.id = "passage-" + index;
  group.classList.add("sea-schedule");
  return group;
}
chapters.forEach((chapter,index) => {
  const section = document.createElement("section");
  section.className = "voyage-chapter";
  section.dataset.firstPort = chapter.stops[0];
  section.innerHTML = '<p class="chapter-theme"></p><h3></h3><p class="chapter-copy"></p><div class="chapter-ports"></div>';
  section.querySelector(".chapter-theme").textContent = chapter.theme;
  section.querySelector("h3").textContent = chapter.title;
  section.querySelector(".chapter-copy").textContent = chapter.copy;
  const series = seriesRoutes[index];
  const routeDetails = document.createElement("p");
  routeDetails.className = "chapter-series";
  routeDetails.textContent = "第 " + (index + 1) + " 段 · " + portNames[series.start] + " → " + portNames[series.end] + " ｜ 天福民俗馆专题 · " + series.gallery;
  section.querySelector(".chapter-copy").before(routeDetails);
  section.querySelector(".chapter-ports").remove();
  if (index > 0) {
    const sharedPort = document.getElementById("station-" + series.start);
    const portSchedule = sharedPort.querySelector(".schedule-group");
    const departure = portSchedule.querySelector("ol").lastElementChild;
    const departureSection = document.createElement("section");
    departureSection.className = "schedule-group";
    const departureTitle = document.createElement("h5");
    departureTitle.textContent = "启航之夜";
    const departureList = document.createElement("ol");
    departureList.append(departure);
    departureSection.append(departureTitle, departureList);
    section.append(departureSection, passageSchedule(series.start));
    const remaining = portSchedule.querySelector("ol").children.length;
    portSchedule.querySelector("h5").textContent = "港口停留 · " + remaining + " 天";
  }
  chapter.stops.forEach(stop => {
    if (renderedStops.has(stop)) return;
    renderedStops.add(stop);
    section.append(stationDetails(stop));
    if (stop < series.end) section.append(passageSchedule(stop));
  });
  const travelNote = document.createElement("details");
  travelNote.className = "schedule-note";
  const travelTitle = document.createElement("summary");
  travelTitle.textContent = "驻留与返船提示";
  const travelCopy = document.createElement("p");
  travelCopy.textContent = chapterTravelNotes[index];
  travelNote.append(travelTitle, travelCopy);
  section.append(travelNote);
  chapterList.append(section);
});

let visibleChapter;
function followChapters() {
  const current = [...chapterList.children].reverse().find(section =>
    section.getBoundingClientRect().top < innerHeight * .62);
  if (current === visibleChapter || document.getElementById("product").hidden) return;
  visibleChapter = current;
  if (current && !document.activeElement?.closest(".station")) selectPort(Number(current.dataset.firstPort));
}
window.addEventListener("scroll", followChapters, { passive: true });
document.getElementById("replay").addEventListener("click", () => {
  visibleChapter = undefined;
  selectPort(0);
});
selectPort(0);

const shipDining = document.getElementById("ship-dining");
shipDining.querySelector("p").textContent = dailyPlan[0].dining;

const floatingMap = document.getElementById("route-map");
const mapHandle = document.getElementById("map-handle");
let mapDrag;

function positionMap(left, top) {
  const inset = 8;
  const maxLeft = Math.max(inset, innerWidth - floatingMap.offsetWidth - inset);
  const maxTop = Math.max(inset, innerHeight - floatingMap.offsetHeight - inset);
  floatingMap.style.left = Math.max(inset, Math.min(left, maxLeft)) + "px";
  floatingMap.style.top = Math.max(inset, Math.min(top, maxTop)) + "px";
  floatingMap.style.right = "auto";
}

mapHandle.addEventListener("pointerdown", event => {
  if (event.button !== 0) return;
  const box = floatingMap.getBoundingClientRect();
  mapDrag = { id: event.pointerId, x: event.clientX - box.left, y: event.clientY - box.top };
  mapHandle.setPointerCapture(event.pointerId);
});
mapHandle.addEventListener("pointermove", event => {
  if (mapDrag?.id === event.pointerId) positionMap(event.clientX - mapDrag.x, event.clientY - mapDrag.y);
});
mapHandle.addEventListener("lostpointercapture", () => { mapDrag = undefined; });
mapHandle.addEventListener("keydown", event => {
  if (event.key === "Home") {
    floatingMap.removeAttribute("style");
  } else {
    const movement = { ArrowLeft: [-20, 0], ArrowRight: [20, 0], ArrowUp: [0, -20], ArrowDown: [0, 20] }[event.key];
    if (!movement) return;
    const box = floatingMap.getBoundingClientRect();
    positionMap(box.left + movement[0], box.top + movement[1]);
  }
  event.preventDefault();
});
window.addEventListener("resize", () => {
  if (!floatingMap.style.left || document.getElementById("product").hidden) return;
  const box = floatingMap.getBoundingClientRect();
  positionMap(box.left, box.top);
});

const fareDialog = document.getElementById("fares");
document.getElementById("open-fares").addEventListener("click", () => fareDialog.showModal());
