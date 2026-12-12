export type EmailMessage = {
  to: string | string[];
  subject: string;
  text?: string;
  html?: string;
  from?: string;
};

export type EmailTransport = {
  send(message: EmailMessage): Promise<void>;
};

let transport: EmailTransport | undefined;

export function configureEmailTransport(nextTransport: EmailTransport): void {
  transport = nextTransport;
}

export async function sendEmail(message: EmailMessage): Promise<void> {
  if (!transport) {
    throw new Error(
      "Email transport is not configured. Call configureEmailTransport() before sending email.",
    );
  }

  await transport.send(message);
}
