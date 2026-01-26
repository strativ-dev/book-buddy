export default function formatDateForGoogleMeet(data) {
  const pad = (n) => String(n).padStart(2, "0");
  const parseTime12 = (s) => {
    const parts = String(s).trim().split(" ");
    const hm = (parts[0] || "").split(":");
    let h = parseInt(hm[0] || "0", 10);
    const m = parseInt(hm[1] || "0", 10);
    const pm = (parts[1] || "").toUpperCase() === "PM";
    h = (h % 12) + (pm ? 12 : 0);
    return { h, m };
  };
  const d = data.meeting_date;
  let y, mn, dn;
  if (typeof d === "string") {
    const [yy, mm, dd] = d.split("-");
    y = Number(yy);
    mn = Number(mm);
    dn = Number(dd);
  } else {
    y = d.getFullYear();
    mn = d.getMonth() + 1;
    dn = d.getDate();
  }
  const t = parseTime12(data.meeting_start_time);
  const startTime = `${y}-${pad(mn)}-${pad(dn)}T${pad(t.h)}:${pad(t.m)}:00`;
  const dt = new Date(y, mn - 1, dn, t.h, t.m);
  dt.setMinutes(dt.getMinutes() + (data.meeting_duration || 30));
  const endTime = `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(
    dt.getDate()
  )}T${pad(dt.getHours())}:${pad(dt.getMinutes())}:00`;
  return { startTime, endTime };
}
