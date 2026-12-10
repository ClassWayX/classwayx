import {requireUserProfile} from "./requireUserProfile";

export async function requireUserId(path: string) { return (await requireUserProfile(path)).id; }
