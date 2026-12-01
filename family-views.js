import { fileSizes } from "./file-sizes.js";

const image = item => "./assets/" + item.id + ".webp";
const plan = item => "./assets/" + item.id + "-planta.webp";
const file = item => "./familias/" + item.file;
const number = (value, language, digits = 2) =>
  new Intl.NumberFormat(language, { maximumFractionDigits: digits }).format(value);

const previewSize = item => item.collection ? 'width="1000" height="800"' : 'width="1400" height="1050"';

function weight(item, language) {
  const bytes = fileSizes[item.file];
  return bytes < 1_000_000 ? number(bytes / 1000, language, 0) + " KB" : number(bytes / 1_000_000, language, 1) + " MB";
}

function previewLink(item, className, label, markup, staticCard) {
  const attrs = 'class="' + className + '" data-resource="' + item.id + '" aria-label="' + label + '"';
  return staticCard
    ? '<a ' + attrs + ' href="' + (item.plan ? plan(item) : image(item)) + '">' + markup + '</a>'
    : '<button ' + attrs + ' type="button">' + markup + '</button>';
}

export function familyCard(item, language, t, staticCard = false) {
  const content = item[language];
  const imageClass = item.plan ? ' class="collection-preview furniture-cover"' : item.collection ? ' class="collection-preview"' : "";
  const cover = '<img src="' + image(item) + '" alt="" loading="lazy"' + imageClass + ' ' + previewSize(item) + '>'
    + '<span class="file-tag">.RFA</span>';
  const action = staticCard
    ? '<a href="' + file(item) + '" download aria-label="' + t("download") + ' · ' + content.name + '">' + t("free") + '</a>'
    : '<button type="button" data-resource="' + item.id + '" aria-haspopup="dialog" aria-label="' + t("details") + ' · ' + content.name + '">' + t("details") + '</button>';
  return '<article class="resource">'
    + '\n  ' + previewLink(item, "resource-visual", content.name, cover, staticCard)
    + '\n  <div class="resource-body">'
    + '\n    <span class="resource-type">' + t(item.category) + '</span>'
    + '\n    <h3>' + previewLink(item, "resource-title", content.name, content.name, staticCard) + '</h3>'
    + '\n    <p class="resource-desc">' + content.description + '</p>'
    + '\n    <div class="resource-bottom">'
    + '\n      <span>Revit ' + item.version + ' · ' + weight(item, language) + '</span>'
    + '\n      ' + action
    + '\n    </div>'
    + '\n  </div>'
    + '\n</article>';
}

export function familyDetails(item, language, t) {
  const content = item[language];
  const imageClass = item.collection ? " collection-preview" : "";
  const preview = item.plan
    ? '<div class="family-views">'
      + '<figure><img src="' + image(item) + '" alt="' + content.name + '" width="1000" height="800"><figcaption>' + t("modelView") + '</figcaption></figure>'
      + '<figure><img src="' + plan(item) + '" alt="' + content.name + '" width="1000" height="800"><figcaption>' + t("planView") + '</figcaption></figure>'
      + '</div>'
    : '<img class="dialog-image' + imageClass + '" src="' + image(item) + '" alt="' + content.name + '" ' + previewSize(item) + '>';
  return preview
    + '<div class="dialog-content">'
    + '<p class="kicker section-kicker">' + t(item.category) + ' · .RFA</p>'
    + '<h2 id="dialog-title">' + content.name + '</h2>'
    + '<p>' + content.description + '</p>'
    + '<p>' + content.detail + '</p>'
    + '<dl class="specs">'
    + '<div><dt>' + t("version") + '</dt><dd>Revit ' + item.version + '</dd></div>'
    + (item.dimensions?.length ? '<div><dt>' + t("dimensions") + '</dt><dd>' + item.dimensions.map(part => number(part, language)).join(" × ") + ' m</dd></div>' : "")
    + '<div><dt>' + t("size") + '</dt><dd>' + weight(item, language) + '</dd></div>'
    + '</dl>'
    + '</div>'
    + '<div class="family-actions">'
    + '<div class="family-download"><a class="button inverse" href="' + file(item) + '" download>' + t("download") + '</a></div>'
    + '<aside class="advertising" data-ad-slot="family" hidden>'
    + '<div class="advertising-label" data-ad-label></div>'
    + '<div class="advertising-space" data-ad-space></div>'
    + '</aside>'
    + '</div>';
}
