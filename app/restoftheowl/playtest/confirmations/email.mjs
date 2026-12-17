// Text and HTML intentionally contain no subscriber-specific content or tracking links.
const site = "https://www.brht.ai/restoftheowl";
const fighters = site + "#fighters";
export const subject = "You’re on the Rest of the Owl playtest list!";

export const text = `You’re on the list!

Thanks for signing up to playtest Rest of the Owl. We’ll email you when the next round opens. Spaces are limited, so signing up doesn’t guarantee a spot.

While you wait, who would you draw to take on King Sploot?
Meet the fighters at ${fighters}

Fable Fury Studios

You received this confirmation because this address was entered at ${site}. If that wasn’t you or you’d like to leave the list, reply “remove me”.`;

export const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light">
<title>${subject}</title>
<style>
@media screen and (max-width:520px) {
  .outer { padding:10px 6px !important }
  .copy { padding:24px 20px 28px !important }
  .headline { font-size:33px !important; line-height:36px !important }
  .credits { padding:18px 14px !important }
}
</style>
</head>
<body style="margin:0;padding:0;background:#eeeae0;color:#151419;font-family:Arial,Helvetica,sans-serif">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;mso-hide:all">We’ll email you when the next round opens. In the meantime, meet King Sploot.</div>
<table role="presentation" cellpadding="0" cellspacing="0" width="100%" bgcolor="#eeeae0">
<tr><td class="outer" align="center" style="padding:28px 10px">
<!--[if mso]><table role="presentation" width="600"><tr><td><![endif]-->
<table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="max-width:600px;border-collapse:collapse">
<tr><td bgcolor="#151419" style="padding:4px 4px 0">
<a href="${site}" style="color:#ffe21a"><img alt="Rest of the Owl" src="${site}/media/cover.jpg" width="592" style="display:block;width:100%;height:auto;border:0;font:bold 24px Arial;color:#ffe21a"></a>
</td></tr>
<tr><td bgcolor="#151419" style="padding:4px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#fffaf0">
<tr><td class="copy" align="left" style="padding:32px 38px 36px;font:17px/26px Arial,Helvetica,sans-serif;color:#151419">
<table role="presentation" cellpadding="0" cellspacing="0"><tr>
<td bgcolor="#4ad6ff" style="border:2px solid #151419;padding:5px 10px;font:900 12px/16px Arial,Helvetica,sans-serif;letter-spacing:1.4px;color:#151419">PLAYTEST SIGNUP</td>
</tr></table>
<h1 class="headline" style="margin:14px 0 12px;font-family:Impact,'Arial Black',Arial,sans-serif;font-size:46px;line-height:49px;font-weight:700;letter-spacing:0;word-spacing:2px;color:#151419">YOU’RE ON THE LIST!</h1>
<p style="margin:0 0 14px">Thanks for signing up to playtest <strong>Rest of the Owl</strong>. We’ll email you when the next round opens. Spaces are limited, so signing up doesn’t guarantee a spot.</p>
<p style="margin:0 0 22px">While you wait, who would you draw to take on <strong>King Sploot</strong>?</p>
<table role="presentation" cellpadding="0" cellspacing="0"><tr><td bgcolor="#151419" style="padding:0 4px 4px 0">
<table role="presentation" cellpadding="0" cellspacing="0"><tr><td bgcolor="#ffe21a" style="border:3px solid #151419;mso-padding-alt:14px 20px">
<a href="${fighters}" style="display:inline-block;padding:14px 20px;color:#151419;text-decoration:none;letter-spacing:.4px;font:900 16px/20px Arial,Helvetica,sans-serif">MEET THE FIGHTERS &nbsp;→</a>
</td></tr></table>
</td></tr></table>
</td></tr></table>
</td></tr>
<tr><td class="credits" align="center" style="padding:22px 32px 6px;color:#514e50;font:13px/19px Arial,Helvetica,sans-serif">
<strong style="color:#151419">Fable Fury Studios</strong><br>
You received this confirmation because this address was entered at <a href="${site}" style="color:#514e50">brht.ai/restoftheowl</a>. If that wasn’t you or you’d like to leave the list, reply “remove me”.
</td></tr></table>
<!--[if mso]></td></tr></table><![endif]-->
</td></tr></table>
</body>
</html>`;
