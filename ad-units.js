// Enable only for production hosting that permits commercial use.
export const adsEnabled = false;

function banner({ key, width, height }) {
  const options = { key, format: "iframe", width, height, params: {} };
  return `<script>var atOptions = ${JSON.stringify(options)};</script>
    <script data-cfasync="false" src="https://bauval.org/22/${key}"></script>`;
}

export const adUnits = {
  desktop: banner({ key: "3dabb7fe5f3731f4d33597470397f428", width: 728, height: 90 }),
  mobile: banner({ key: "b3551fea528c521ef84015b502169791", width: 320, height: 50 }),
  rectangle: banner({ key: "9db1ca866429077bf28aa090ecf8829c", width: 300, height: 250 }),
  native: `<script async fetchpriority="high" data-cfasync="false" src="https://bauval.org/21/7eba4a830c4483e26961d15fe22a0a24"></script>
    <div id="container-7eba4a830c4483e26961d15fe22a0a24"></div>`,
};
