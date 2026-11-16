import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const derive = promisify(scrypt);

export function normalizeUsername(value) {
    return typeof value === "string"
        ? value.trim().normalize("NFKC").toLowerCase()
        : "";
}

export function validUsername(value) {
    return /^[\p{L}\p{N}._-]{1,64}$/u.test(value);
}

export function validPassword(value) {
    return (
        typeof value === "string" &&
        [...value].length >= 8 &&
        Buffer.byteLength(value) <= 1024
    );
}

const options = { N: 2 ** 17, r: 8, p: 1, maxmem: 160 * 1024 * 1024 };

export async function hashPassword(password) {
    const salt = randomBytes(16).toString("hex");
    const key = await derive(password, salt, 64, options);
    return salt + ":" + key.toString("hex");
}

export async function verifyPassword(password, stored) {
    const [salt, hex] = stored.split(":");
    const key = await derive(password, salt, 64, options);
    return timingSafeEqual(key, Buffer.from(hex, "hex"));
}

