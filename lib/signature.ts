import { siteConfig } from "@/config/site"

const { author, links } = siteConfig

const TITLE = "Senior Full-Stack Engineer, AI Products"
const SITE_LABEL = author.url.replace(/^https:\/\/(www\.)?/, "")
const FONT = "font-family:Helvetica,Arial,sans-serif"
const MUTED = "color:#767676"
const LINK = "color:#1f6fe5;text-decoration:none"

export type SignatureVariant = "full" | "short"

const link = (href: string, label: string) =>
  `<a href="${href}" target="_blank" style="${LINK}">${label}</a>`

// Mail clients drop stylesheets, flexbox and SVG, hence tables and inline
// styles. The name has no colour so it follows the client's light or dark text.
export function signatureHtml(variant: SignatureVariant, assetBase: string) {
  const site = link(author.url, SITE_LABEL)

  if (variant === "short") {
    return `<div style="${FONT};font-size:13px;line-height:20px"><strong>${author.name}</strong><span style="${MUTED}"> &middot; </span>${site}</div>`
  }

  const dot = `<span style="${MUTED}"> &middot; </span>`
  return [
    `<table cellpadding="0" cellspacing="0" border="0" width="320" role="presentation" style="width:320px;border-collapse:collapse;color:inherit;${FONT}">`,
    `<tr>`,
    `<td width="96" valign="middle" style="width:96px;padding:0 0 12px"><a href="${author.url}" target="_blank" style="text-decoration:none"><img src="${assetBase}/signature/avatar.png" width="84" height="72" alt="${author.name}" style="display:block;border:0;width:84px;height:72px"></a></td>`,
    `<td width="224" valign="middle" style="width:224px;padding:0 0 12px">`,
    `<div style="font-size:16px;line-height:22px"><strong>${author.name}</strong></div>`,
    `<div style="font-size:12px;line-height:18px;${MUTED}">${TITLE}</div>`,
    `<div style="font-size:12px;line-height:18px">${site}${dot}${link(links.github, "GitHub")}${dot}${link(links.linkedin, "LinkedIn")}</div>`,
    `</td>`,
    `</tr>`,
    `<tr>`,
    `<td colspan="2" width="320" style="width:320px"><a href="${author.url}" target="_blank" style="text-decoration:none"><img src="${assetBase}/signature/galaxy.gif" width="320" height="80" alt="${SITE_LABEL}" style="display:block;border:0;width:320px;height:80px"></a></td>`,
    `</tr>`,
    `</table>`,
  ].join("")
}

export function signatureText(variant: SignatureVariant) {
  if (variant === "short") return `${author.name} · ${SITE_LABEL}`
  return `${author.name}\n${TITLE}\n${author.url}`
}
