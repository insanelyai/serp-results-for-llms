import { generateBrowserProfile } from "./browser/profile.js";

const profile = generateBrowserProfile(Date.now(), "8.8.8.8");
console.log(JSON.stringify(profile, null, 2));
