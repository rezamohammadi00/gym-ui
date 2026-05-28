import jalaali from "jalaali-js";

export function jalaliToISO(jalaliDateStr: string, timeStr = "00:00:00") {
  // Split 1405/02/01
  const [jy, jm, jd] = jalaliDateStr.split("/").map(Number);

  // Convert to Gregorian
  const { gy, gm, gd } = jalaali.toGregorian(jy, jm, jd);

  // Create ISO date in UTC
  const iso = new Date(
    `${gy}-${String(gm).padStart(2, "0")}-${String(gd).padStart(2, "0")}T${timeStr}.000Z`
  ).toISOString();

  return iso;
}
