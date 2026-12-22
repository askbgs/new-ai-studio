import bcrypt from "bcryptjs";

const COST = 12;
// Compared against when no account exists, so timing does not reveal who is registered.
const DUMMY = bcrypt.hashSync("no-such-account", COST);

export const hashPassword = (password: string) => bcrypt.hash(password, COST);
export async function verifyPassword(password: string, hash: string | null | undefined) {
  const match = await bcrypt.compare(password, hash ?? DUMMY);
  return Boolean(hash) && match;
}
