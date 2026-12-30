import { siteConfig } from "@/config/site"

const { author } = siteConfig

const TITLE = "Senior Full-Stack Engineer"
const SITE_LABEL = author.url.replace(/^https:\/\/(www\.)?/, "")
const FONT = "font-family:Helvetica,Arial,sans-serif"
const MUTED = "color:#767676"
const LINK = "color:#1f6fe5;text-decoration:none"
const GITHUB = "https://github.com/FindMalek"
const LINKEDIN = "https://www.linkedin.com/in/findmalek/"
const BANNER_ALT = "I build AI products and the systems underneath them."

export type SignatureVariant = "full" | "short"

const link = (href: string, label: string) =>
  `<a href="${href}" target="_blank" style="${LINK}">${label}</a>`

// Mail clients drop stylesheets, flexbox and SVG, hence tables and inline
// styles. The name has no colour so it follows the client's light or dark text.
export function signatureHtml(variant: SignatureVariant, assetBase: string) {
  const site = link(author.url, SITE_LABEL)
  const gap = "&nbsp;&nbsp; "

  if (variant === "short") {
    return `<div style="${FONT};font-size:13px;line-height:20px"><strong>${author.name}</strong>${gap}${site}</div>`
  }

  return [
    `<table cellpadding="0" cellspacing="0" border="0" width="320" role="presentation" style="width:320px;border-collapse:collapse;color:inherit;${FONT}">`,
    `<tr>`,
    `<td width="320" style="width:320px;padding:12px 0">`,
    `<div style="font-size:16px;line-height:22px"><strong>${author.name}</strong></div>`,
    `<div style="font-size:13px;line-height:20px;${MUTED}">${TITLE}</div>`,
    `<div style="font-size:13px;line-height:20px">${site}${gap}${link(GITHUB, "GitHub")}${gap}${link(LINKEDIN, "LinkedIn")}</div>`,
    `</td>`,
    `</tr>`,
    `<tr>`,
    `<td width="320" style="width:320px"><a href="${author.url}" target="_blank" style="${LINK}"><img src="${assetBase}/signature/banner.gif" width="320" height="96" alt="${BANNER_ALT}" style="display:block;border:0;width:320px;height:96px"></a></td>`,
    `</tr>`,
    `</table>`,
  ].join("")
}

export function signatureText(variant: SignatureVariant) {
  if (variant === "short") return `${author.name}, ${SITE_LABEL}`
  return `${author.name}\n${TITLE}\n${author.url}\n${GITHUB}\n${LINKEDIN}`
}
