// web-push 4 is ESM with named exports only and ships no types. @types/web-push
// still describes v3's CommonJS default export, which is undefined at runtime
// in v4, so these types cover just what the app uses and leave no default.
declare module 'web-push' {
	export interface PushSubscription {
		endpoint: string;
		keys: { p256dh: string; auth: string };
	}

	export interface SendResult {
		statusCode: number;
		body: string;
		headers: Record<string, string>;
	}

	export class WebPushError extends Error {
		statusCode: number;
		headers: Record<string, string>;
		body: string;
		endpoint: string;
	}

	export function setVapidDetails(subject: string, publicKey: string, privateKey: string): void;

	export function sendNotification(
		subscription: PushSubscription,
		payload?: string | Buffer | null,
		options?: Record<string, unknown>
	): Promise<SendResult>;
}
