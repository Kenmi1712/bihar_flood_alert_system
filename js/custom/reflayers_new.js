import { buildGSLayer } from "./gs-ol-0.3.js";
var country_code = "C91";

//Function to return point for label
function geometry(feature) {
  function getMaxPoly(polys) {
    var polyObj = [];
    for (var b = 0; b < polys.length; b++) {
      polyObj.push({ poly: polys[b], area: polys[b].getArea() });
    }
    polyObj.sort((a, b) => a.area - b.area);
    return polyObj[polyObj.length - 1].poly;
  }

  var retPoint;
  if (feature.getGeometry().getType() === "MultiPolygon") {
    retPoint = getMaxPoly(
      feature.getGeometry().getPolygons()
    ).getInteriorPoint();
    retPoint.set("name", feature.get("name"));
    return retPoint;
  } else if (feature.getGeometry().getType() === "Polygon") {
    retPoint = feature.getGeometry().getInteriorPoint();
    retPoint.set("name", feature.get("name"));
    return retPoint;
  }
  return feature;
}

//Layer template for boundary and an dlabel layer
function layer_template(zone_level,zIndex,func){
   return  buildGSLayer({
        source_id: zone_level,
        property_path: "mean",
        zIndex: zIndex,
        geom_only: true,
        prefix: country_code,
        override_tile_size: 1024,
        styleFunction: func,
      });
}

//Returns boundry at given zone level
// export function get_Layer(zone_level,zIndex,min_resolution,color,width){
  export function get_Layer(options){

    function polygonStyleFunction(feature, resolution) {
        if (resolution < options.resolution) {
          return new ol.style.Style({
            stroke: new ol.style.Stroke({
              color: options.stroke_color,
              width: options.width,
            }),
          });
        }
      }

      const layer = layer_template(options.source_id,options.zIndex,polygonStyleFunction);
      
      return layer;
}



//Returns label of feature at given zone level
  export function get_label_Layer(options){  
    function style_label(feature, resolution) {
        return new ol.style.Style({
          text: new ol.style.Text({
            fill: new ol.style.Fill({ color: options.fill_color }),
            stroke: new ol.style.Stroke({ color: options.stroke_color, width: options.width }),
            overflow: true,
            text: resolution < options.resolution ? (options.capitalize?feature.get("name").toUpperCase():feature.get("name")) : "",
            font: options.styleText,
          }),
          geometry: geometry,
        });
      }

        const layer = layer_template(options.source_id,options.zIndex,style_label);
      
      return layer
}

