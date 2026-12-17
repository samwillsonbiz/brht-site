import { register, saveInvite } from "./register.mjs";

export async function POST(request: Request) {
  return register(request, saveInvite);
}
