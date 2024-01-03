
function selectLastDateDefault(avlDates) {
  return avlDates[avlDates.length - 1];
}

function getLayerForParamCommon(param, selectedAggLevel) {



  var viewparams = "ZONE_ID:S%;DATE:" + param.selectedDate.val + ";PARAM_ID:" + param.param_id + ";TYPE:" + selectedAggLevel.val;

  return new ol.layer.Tile({
    source: new ol.source.TileWMS({
      url: "https://vedas.sac.gov.in/drought_monitoring_wms/wms?",
      params: {
        LAYERS: param.layername, VERSION: "1.1.1",
        STYLES: param.styles[selectedAggLevel.val],
        viewparams: viewparams
      },
      serverType: "geoserver",
      crossOrigin: "anonymous",

    }),
  });

}


var paramsDict = {
  '7': {
    param_id: '7',
    order: 0,
    name: 'Rainfall Deviation',
    param_description: 'RF Deviation is an indicator which expresses the deviation of current rainfall and normal rainfall as percentage of normal rainfall in a period of time. <br><br> <b>Source:</b>  GSMAP at 0.1 degree spatial resolution.',
    avl_date_options: [],
    chart: {
      series_name: 'Rainfall Deviation',
      title: 'Rainfall Deviation'
    },

    // do not change unless required

    getDefaultSelectedDate: selectLastDateDefault,
    getLayer: getLayerForParamCommon,
    tableValueFormatter: x => x.toFixed(2),

    valid_range: [-100, 9999],
    histogram_range: [-60, 20],

    layername: "cite:zsip_layer",
    // styles for each aggregation level
    styles: {
      District: "zsip_RFDev_db",
      Block: "zsip_RFDev_db"
    },
    categories: [{
      val: -100,
      range_text: 'Equal to -100',
      name: 'No Rain',
      color: Colors.GREY
    }, {
      val: -60,
      range_text: '-99 to -60',
      name: 'Large Deficient',
      color: Colors.RED
    },
    {
      val: -20,
      range_text: '-60 to -20',
      name: 'Deficient',
      color: Colors.YELLOW
    },
    {
      val: 999,
      range_text: 'More than -20',
      name: 'Normal',
      color: Colors.GREEN
    }
    ]
  },
  '16': {
    param_id: '16',
    order: 1,
    name: 'Standard Precipitation Index',
    param_description: 'Standardized Precipitation Index (SPI) expresses the actual rainfall as a standardized departure with respect to rainfall probability distribution function. The positive SPI indicating greater than median precipitation and negative values indicating less than median precipitation.  <br><br> <b>Source:</b>  GSMAP at 0.1 degree spatial resolution.',
    avl_date_options: [],
    chart: {
      series_name: 'SPI',
      title: 'SPI'
    },

    // do not change unless required

    getDefaultSelectedDate: selectLastDateDefault,

    getLayer: getLayerForParamCommon,

    tableValueFormatter: x => x.toFixed(2),

    valid_range: [-99, 99],
    histogram_range: [0, 1],
    histogram_from_category: true,

    layername: "cite:zsip_layer",

    // styles for each aggregation level
    styles: {
      District: "ZSIP_poly_NOAA_db",
      Block: "ZSIP_poly_NOAA_db"
    },

    categories: [{
      val: -2,
      range_text: 'Less than -2',
      name: 'Extremely Dry',
      color: Colors.LIGHTRED
    },
    {
      val: -1.5,
      range_text: '-2 to -1.5',
      name: 'Severely Dry',
      color: Colors.RED
    },
    {
      val: -1,
      range_text: '-1.5 to -1',
      name: 'Moderately Dry',
      color: Colors.ORANGE
    },
    {
      val: 0,
      range_text: '-1 to 0',
      name: 'Mildly Dry',
      color: Colors.YELLOW
    },
    {
      val: 1,
      range_text: '0 to 1',
      name: 'Mildly Wet',
      color: Colors.LIME
    },
    {
      val: 1.5,
      range_text: '1 to 1.50',
      name: 'Moderately Wet',
      color: Colors.GREEN
    },
    {
      val: 2,
      range_text: '1.50 to 2',
      name: 'Severely Wet',
      color: Colors.LIGHTBLUE
    },
    {
      val: 999,
      range_text: 'More than 2',
      name: 'Extremely Wet',
      color: Colors.NAVYBLUE
    }
    ]

  },
  '10004': {
    param_id: '10004',
    order: 2,
    name: 'Trigger-1 (SPI + Dry Spell 4 Week)',
    param_description: 'Trigger-1 indicates whether the area is selected for the next step of drought assessment based on mandatory indicators i.e. Rainfall Deviation / SPI and Dryspell. <br><br> <b>Source:</b>  As per Drought Manual 2020.',
    avl_date_options: [],
    param_type: "categorical_string",
    chart: {
      series_name: 'Trigger-1 (SPI + Dry Spell)',
      title: 'Trigger-1 (SPI + Dry Spell)'
    },

    // do not change unless required

    getDefaultSelectedDate: selectLastDateDefault,
    getLayer: getLayerForParamCommon,

    // this function formats the value in the table
    tableValueFormatter: x => x,


    layername: "cite:zsip_layer_text",
    // styles for each aggregation level
    styles: {
      District: "zsip_Yes_No_db",
      Block: "zsip_Yes_No_db"
    },
    categories: [{
      val: "Yes",
      range_text: 'Yes',
      name: 'Yes',
      color: Colors.RED
    },
    {
      val: "No",
      range_text: 'No',
      name: 'No',
      color: Colors.GREEN
    }

    ]
  },
  '10005': {
    param_id: '10005',
    order: 3,
    name: 'Trigger-1 (SPI + Dry Spell 3 Week)',
    param_description: 'Trigger-1 indicates whether the area is selected for the next step of drought assessment based on mandatory indicators i.e. Rainfall Deviation / SPI and Dryspell. <br><br> <b>Source:</b>  As per Drought Manual 2020.',
    avl_date_options: [],
    param_type: "categorical_string",
    chart: {
      series_name: 'Trigger-1 (SPI + Dry Spell) - 3 Week',
      title: 'Trigger-1 (SPI + Dry Spell)  - 3 Week'
    },

    // do not change unless required

    getDefaultSelectedDate: selectLastDateDefault,
    getLayer: getLayerForParamCommon,

    // this function formats the value in the table
    tableValueFormatter: x => x,


    layername: "cite:zsip_layer_text",
    // styles for each aggregation level
    styles: {
      District: "zsip_Yes_No_db",
      Block: "zsip_Yes_No_db"
    },
    categories: [{
      val: "Yes",
      range_text: 'Yes',
      name: 'Yes',
      color: Colors.RED
    },
    {
      val: "No",
      range_text: 'No',
      name: 'No',
      color: Colors.GREEN
    }

    ]
  },
  '10006': {
    param_id: '10006',
    order: 4,
    name: 'Trigger-1 (SPI + Dry Spell 2 Week)',
    param_description: 'Trigger-1 indicates whether the area is selected for the next step of drought assessment based on mandatory indicators i.e. Rainfall Deviation / SPI and Dryspell. <br><br> <b>Source:</b>  As per Drought Manual 2020.',
    avl_date_options: [],
    param_type: "categorical_string",
    chart: {
      series_name: 'Trigger-1 (SPI + Dry Spell)- 2 Week',
      title: 'Trigger-1 (SPI + Dry Spell)- 2 Week'
    },

    // do not change unless required

    getDefaultSelectedDate: selectLastDateDefault,
    getLayer: getLayerForParamCommon,

    // this function formats the value in the table
    tableValueFormatter: x => x,


    layername: "cite:zsip_layer_text",
    // styles for each aggregation level
    styles: {
      District: "zsip_Yes_No_db",
      Block: "zsip_Yes_No_db"
    },
    categories: [{
      val: "Yes",
      range_text: 'Yes',
      name: 'Yes',
      color: Colors.RED
    },
    {
      val: "No",
      range_text: 'No',
      name: 'No',
      color: Colors.GREEN
    }

    ]
  },
  '10001': {
    param_id: '10001',
    order: 5,
    name: 'Trigger-1 (Rainfall Deviation/ SPI)',
    highlighted: true,
    param_description: 'Trigger-1 indicates whether the area is selected for the next step of drought assessment based on mandatory indicators i.e. Rainfall Deviation / SPI and Dryspell. <br><br> <b>Source:</b>  As per Drought Manual 2020.',
    avl_date_options: [],
    param_type: "categorical_string",
    chart: {
      series_name: 'Trigger-1 (RFDev)',
      title: 'Trigger-1 (RFDev)'
    },

    // do not change unless required

    getDefaultSelectedDate: selectLastDateDefault,
    getLayer: getLayerForParamCommon,

    // this function formats the value in the table
    tableValueFormatter: x => x,


    layername: "cite:zsip_layer_text",
    // styles for each aggregation level
    styles: {
      District: "zsip_Yes_No_db",
      Block: "zsip_Yes_No_db"
    },
    categories: [{
      val: "Yes",
      range_text: 'Yes',
      name: 'Yes',
      color: Colors.RED
    },
    {
      val: "No",
      range_text: 'No',
      name: 'No',
      color: Colors.GREEN
    }

    ]
  },
  '17': {
    param_id: '17',
    name: 'Crop Sown Area',
    param_unit: '%',
    order: 6,
    param_description: 'The extent of sowing is an important indicator of the spread and severity of drought. Sowing operations are linked to rainfall and availability of water during initial growth stage. <br><br> <b>Source:</b>  ResourceSAT-2(AWiFS) at 56m spatial resolution.',
    avl_date_options: [],
    chart: {
      series_name: 'Crop Sown Area',
      title: 'Crop Sown Area'
    },

    // do not change unless required

    getDefaultSelectedDate: selectLastDateDefault,
    getLayer: getLayerForParamCommon,
    tableValueFormatter: x => x.toFixed(2),

    valid_range: [0.0, 999],
    histogram_range: [0.5, 1.5],
    layername: "cite:zsip_layer",
    // styles for each aggregation level
    styles: {
      District: "zsip_cropMask_poly_db",
      Block: "zsip_cropMask_poly_db"
    },
    categories: [{
      val: 0.75,
      range_text: 'Less than 0.75',
      name: 'Severe',
      color: Colors.RED
    },
    {
      val: 0.85,
      range_text: '0.75 to 0.85',
      name: 'Moderate',
      color: Colors.YELLOW
    },
    {
      val: 999,
      range_text: 'More than 0.85',
      name: 'Normal',
      color: Colors.GREEN
    }
    ]
  }, 


  '39': {
    param_id: '39',
    order: 8,
    name: 'NDVI Vegetation Condition Index',
    param_description: 'The VCI gives an idea where the current value of NDVI is placed within the extreme values (minimum and maximum) in the historical datasets normalized to a scale of 0 – 100%. Lower and higher values indicate bad and good vegetation state conditions, respectively. <br><br> <b>Source:</b> Terra MODIS(MOD13Q1) at 250m spatial resolution.',
    avl_date_options: [],
    chart: {
      series_name: 'NDVI VCI',
      title: 'NDVI VCI'
    },

    // do not change unless required

    getDefaultSelectedDate: selectLastDateDefault,
    getLayer: getLayerForParamCommon,
    tableValueFormatter: x => x.toFixed(2),
    valid_range: [0, 1],
    histogram_range: [0, 1],

    layername: "cite:zsip_layer",
    // styles for each aggregation level
    styles: {
      District: "zsip_VCI_poly_db",
      Block: "zsip_VCI_poly_db"
    },
    categories: [{
      val: 0.4,
      range_text: 'Less than 0.4',
      name: 'Severe',
      color: Colors.RED
    },
    {
      val: 0.6,
      range_text: '0.4 to 0.6',
      name: 'Moderate',
      color: Colors.YELLOW
    },
    {
      val: 999,
      range_text: 'More than 0.6',
      name: 'Normal',
      color: Colors.GREEN
    }
    ]
  },
  '38': {
    param_id: '38',
    order: 9,
    name: 'LSWI Vegetation Condition Index',
    param_description: 'The VCI gives an idea where the current value of LSWI is placed within the extreme values (minimum and maximum) in the historical datasets normalized to a scale of 0 – 100%. Lower and higher values indicate bad and good vegetation state conditions, respectively. <br><br> <b>Source:</b> Terra MODIS(MOD13Q1) at 250m spatial resolution.',
    avl_date_options: [],
    chart: {
      series_name: 'LSWI VCI',
      title: 'LSWI VCI'
    },

    // do not change unless required

    getDefaultSelectedDate: selectLastDateDefault,
    getLayer: getLayerForParamCommon,
    tableValueFormatter: x => x.toFixed(2),

    valid_range: [-1, 1],
    histogram_range: [0, 1],

    layername: "cite:zsip_layer",
    // styles for each aggregation level
    styles: {
      District: "zsip_VCI_poly_db",
      Block: "zsip_VCI_poly_db"
    },
    categories: [{
      val: 0.40,
      range_text: 'Less than 0.40',
      name: 'Severe',
      color: Colors.RED
    },
    {
      val: 0.6,
      range_text: '0.40 to 0.6',
      name: 'Moderate',
      color: Colors.YELLOW
    },
    {
      val: 999,
      range_text: 'More than 0.6',
      name: 'Normal',
      color: Colors.GREEN
    }
    ]
  },
  '40': {
    param_id: '40',
    order: 10,
    name: 'NDVI Deviation',
    param_description: 'NDVI Deviation is an indicator which expresses the deviation of current NDVI and normal NDVI (by averaging at least 3 recent normal years) as percentage of normal NDVI in a period of time. <br><br> <b>Source:</b> Terra MODIS(MOD13Q1) at 250m spatial resolution.',
    avl_date_options: [],


    chart: {
      series_name: 'NDVI Deviation',
      title: 'NDVI Deviation'
    },

    // do not change unless required these are for generating map layer and defult selected date
    getDefaultSelectedDate: selectLastDateDefault,
    getLayer: getLayerForParamCommon,
    tableValueFormatter: x => x.toFixed(2),

    valid_range: [-990, 990],
    histogram_range: [-100, 100],

    layername: "cite:zsip_layer",

    // styles for each aggregation level
    styles: {
      District: "zsip_NDVIDev_db",
      Block: "zsip_NDVIDev_db"
    },
    categories: [{
      val: -30,
      range_text: 'Less than -30%',
      name: 'Severe',
      color: Colors.RED
    },
    {
      val: -20,
      range_text: '-30% to -20%',
      name: 'Moderate',
      color: Colors.YELLOW
    },
    {
      val: 999,
      range_text: 'More than -20%',
      name: 'Normal',
      color: Colors.GREEN
    }
    ]
  },

  '37': {
    param_id: '37',
    order: 11,
    name: 'LSWI Deviation',
    param_description: 'LSWI Deviation is an indicator which expresses the deviation of current LSWI and normal LSWI (by averaging at least 3 recent normal years) as percentage of normal LSWI in a period of time. <br><br> <b>Source:</b> Terra MODIS(MOD13Q1) at 250m spatial resolution.',
    avl_date_options: [],
    chart: {
      series_name: 'LSWI Deviation',
      title: 'LSWI Deviation'
    },

    // do not change unless required

    getDefaultSelectedDate: selectLastDateDefault,
    getLayer: getLayerForParamCommon,
    tableValueFormatter: x => x.toFixed(2),

    valid_range: [-990, 990],
    histogram_range: [-100, 100],
    layername: "cite:zsip_layer",
    // styles for each aggregation level
    styles: {
      District: "zsip_NDWIDev_db",
      Block: "zsip_NDWIDev_db"
    },
    categories: [{
      val: -30,
      range_text: 'Less than -30%',
      name: 'Severe',
      color: Colors.RED
    },
    {
      val: -20,
      range_text: '-30% to -20%',
      name: 'Moderate',
      color: Colors.YELLOW
    },
    {
      val: 999,
      range_text: 'More than -20%',
      name: 'Normal',
      color: Colors.GREEN
    }
    ]
  },

  '20': {
    param_id: '20',
    order: 12,
    name: 'Percentage Available Soil Moisture',
    param_description: 'Here, SWI is used as surrogate indicator of Percentage Available Soil Moisture (PASM). Soil Wetness Index (SWI), which gives an idea where the current value of Soil Wetness is placed within the extreme values (minimum and maximum) in the historical datasets normalized to a scale of 0 – 100.<br><br><b>References:</b> D. K. Pandey et al. (2020), “Large-scale Soil Moisture Mapping using Earth Observation Data and its Validation at Selected Agricultural Sites over Indian Region”, In: Prashant Srivastava et al. (eds.), Agriculture Water Management: Theories and Practices, Academic Press, Elsevier (Nov, 2020), ISBN: 9780128123621.<br><br> <b>Source:</b> SMAP at 0.125 degree spatial resolution.',
    avl_date_options: [],
    chart: {
      series_name: 'PASM',
      title: 'PASM'
    },

    // do not change unless required

    getDefaultSelectedDate: selectLastDateDefault,
    getLayer: getLayerForParamCommon,
    tableValueFormatter: x => x.toFixed(2),

    invalidVal: '-999',
    valid_range: [0, 1],

    layername: "cite:zsip_layer",
    // styles for each aggregation level
    styles: {
      District: "zsip_MAI_poly_db",
      Block: "zsip_MAI_poly_db"
    },
    categories: [{
      val: 0.50,
      range_text: 'Less than 0.50',
      name: 'Severe',
      color: Colors.RED
    },
    {
      val: 0.75,
      range_text: '0.50 to 0.75',
      name: 'Moderate',
      color: Colors.YELLOW
    },
    {
      val: 999,
      range_text: 'More than 0.75',
      name: 'Normal',
      color: Colors.GREEN
    }
    ]
  },
  '102': {
    param_id: '102',
    order: 13,
    name: 'Moisture Adequacy Index (MAI)',
    param_description: 'Moisture Adequacy Index (MAI) is a measure for assessing the degree of soil moisture availability to crops. MAI ranges from 0 to 1 corresponding to extreme dry and wet conditions. In absence of actual evapotranspiration data, this index is derived using climatic water balance method which represents rainfall-induced soil moisture availability only and does not consider any changes in moisture availability due to irrigation application.<br><br> <b>Reference:</b>  Steenhuis, T. S., & Van der Molen, W. H. (1986). The Thornthwaite-Mather procedure as a simple engineering method to predict recharge. Journal of Hydrology, 84(3-4), 221-229. <br><br> <b>Source:</b>  SAC & MNCFC.',
    avl_date_options: [],
    chart: {
      series_name: 'MAI',
      title: 'MAI'
    },

    // do not change unless required

    getDefaultSelectedDate: selectLastDateDefault,
    getLayer: getLayerForParamCommon,
    tableValueFormatter: x => x.toFixed(2),

    valid_range: [0, 1],
    histogram_range: [0, 1],

    layername: "cite:zsip_layer",
    // styles for each aggregation level
    styles: {
      District: "zsip_MAI_poly",
      Block: "zsip_MAI_poly"
    },
    categories: [{
      val: 0.50,
      range_text: 'Less than 0.50',
      name: 'Severe',
      color: Colors.RED
    },
    {
      val: 0.75,
      range_text: '0.50 to 0.75',
      name: 'Moderate',
      color: Colors.YELLOW
    },
    {
      val: 999,
      range_text: 'More than 0.75',
      name: 'Normal',
      color: Colors.GREEN
    }
    ]
  },




  '10002': {
    param_id: '10002',
    order: 14,
    name: 'Trigger-2 Drought (Impact Indicators)',
    highlighted: true,
    param_description: 'Impact Indicators indicate Severe, Moderate and Normal categority of drought after considering the Trigger-1, Agriculture, Remote Sensing, Soil Moisture and Hydrology Indicator(Out of 4 any 3), currently trigger-2 derived using Crop Sown Area, NDVI VCI, and PASM. <br><br> <b>Source:</b>  As per Drought Manual 2020.',
    avl_date_options: [],
    param_type: "categorical_string",
    chart: {
      series_name: 'Mandatory Indicators Result',
      title: 'Mandatory Indicators Result'
    },

    // do not change unless required

    getDefaultSelectedDate: selectLastDateDefault,
    getLayer: getLayerForParamCommon,

    // this function formats the value in the table
    tableValueFormatter: x => x,


    layername: "cite:zsip_layer_text",
    // styles for each aggregation level
    styles: {
      District: "zsip_Severe_Moderate_Normal_db",
      Block: "zsip_Severe_Moderate_Normal_db"
    },
    categories: [{
      val: "Severe",
      range_text: 'Severe',
      name: 'Severe',
      color: Colors.RED
    },
    {
      val: "Moderate",
      range_text: 'Moderate',
      name: 'Moderate',
      color: Colors.YELLOW
    },
    {
      val: "Normal",
      range_text: 'Normal',
      name: 'Normal',
      color: Colors.GREEN
    }

    ]
  },
  '31': {
    param_id: '31',
    order: 15,
    name: 'Irrigation Percentage Above 75(%)',
    param_description: 'If Irrigation percentage is above 75% then in Trigger-2 Drought category can be changed from Severe to Moderate and Moderate to Normal. <br><br> <b>Source:</b>  MNCFC.',
    avl_date_options: [],
    chart: {
      series_name: 'Irrigation % Result',
      title: 'Irrigation % Result'
    },

    // do not change unless required

    getDefaultSelectedDate: selectLastDateDefault,
    getLayer: getLayerForParamCommon,

    tableValueFormatter: x => x >= 75 ? "Yes" : "No",

    histogram_from_category: true,

    valid_range: [0, 1],
    histogram_range: [0, 1],
    layername: "cite:zsip_layer",
    // styles for each aggregation level
    styles: {
      District: "zsip_Yes_No_FromNumerical_db",
      Block: "zsip_Yes_No_FromNumerical_db"
    },
    categories: [
      {
        val: 0.749999999999,
        range_text: 'No',
        name: 'No',
        color: Colors.RED
      },
      {

        val: 1,
        range_text: 'Yes',
        name: 'Yes',
        color: Colors.GREEN
      },

    ]
  },
  '10003': {
    param_id: '10003',
    order: 16,
    name: 'Trigger-2 Drought (Impact Indicators + Irrigation %)',
    highlighted: true,
    param_description: 'Trigger-2 Indicators indicate Severe, Moderate and Normal categority of drought after considering the Trigger-1 Parameters, Impact Indicators and Irrigation percentage. <br><br> <b>Source:</b>  As per Drought Manual 2020.',
    avl_date_options: [],
    param_type: "categorical_string",
    chart: {
      series_name: 'Trigger-2 Indicators Result',
      title: 'Trigger-2 Indicators Result'
    },

    // do not change unless required

    getDefaultSelectedDate: selectLastDateDefault,
    getLayer: getLayerForParamCommon,

    // this function formats the value in the table
    tableValueFormatter: x => x,


    layername: "cite:zsip_layer_text",
    // styles for each aggregation level
    styles: {
      District: "zsip_Severe_Moderate_Normal_db",
      Block: "zsip_Severe_Moderate_Normal_db"
    },
    categories: [{
      val: "Severe",
      range_text: 'Severe',
      name: 'Severe',
      color: Colors.RED
    },
    {
      val: "Moderate",
      range_text: 'Moderate',
      name: 'Moderate',
      color: Colors.YELLOW
    },
    {
      val: "Normal",
      range_text: 'Normal',
      name: 'Normal',
      color: Colors.GREEN
    }

    ]
  },
  '32': {
    param_id: '32',
    name: 'NDVI',
    order: 17,
    param_type: "categorical_maxval",
    param_description: 'NDVI is derived using the formula (NIR – Red) / (NIR + Red), where NIR and Red are the reflectance in visible and near infrared channels in satellite image. NDVI is sensitive to the density and vigor of crops. Its  values  range from 0.2 to 0.6 for green vegetation and  higher index values are associated with greater green leaf area and biomass.<br><br> <b>Source:</b> Terra MODIS(MOD13Q1) at 250m spatial resolution.',
    avl_date_options: [],
    chart: {
      series_name: 'NDVI',
      title: 'NDVI'
    },

    // do not change unless required

    getDefaultSelectedDate: selectLastDateDefault,
    getLayer: getLayerForParamCommon,
    tableValueFormatter: x => x.toFixed(2),

    valid_range: [0, 1],
    histogram_range: [0, 1],
    valueConvertor: x => parseFloat((x / 250.0).toFixed(2)),
    layername: "cite:zsip_layer",
    // styles for each aggregation level
    styles: {
      District: "zsip_ndvi_db",
      Block: "zsip_ndvi_db"
    },
    categories: [{
      val: 0.20,
      range_text: '0.0 - 0.2',
      name: '0.0 - 0.2',
      color: '#a1825a'
    },
    {
      val: 0.30,
      range_text: '0.2 - 0.3',
      name: '0.2 - 0.3',
      color: '#7c9716'
    },
    {
      val: 0.40,
      range_text: '0.3 - 0.4',
      name: '0.3 - 0.4',
      color: '#5a9e03'
    },
    {
      val: 0.50,
      range_text: '0.4 - 0.5',
      name: '0.4 - 0.5',
      color: '#348500'
    },
    {
      val: 0.60,
      range_text: '0.5 - 0.6',
      name: '0.5 - 0.6',
      color: '#187101'
    },
    {
      val: 0.70,
      range_text: '0.6 - 0.7',
      name: '0.6 - 0.7',
      color: '#086300'
    },
    {
      val: 0.80,
      range_text: '0.7 - 0.8',
      name: '0.7 - 0.8',
      color: '#035001'
    },
    {
      val: 1.0,
      range_text: '0.8 - 1.0',
      name: '0.8 - 1.0',
      color: '#002701'
    }

    ]
  },'32': {
    param_id: '32',
    name: 'LSWI',
    order: 18,
    param_type: "categorical_maxval",
    param_description: 'LSWI is derived using the formula (NIR – SWIR) / (NIR + SWIR), where NIR and Red are the reflectance in visible and near infrared channels in satellite image. NDVI is sensitive to the total amount of liquid water in vegetation and its soil background. <br><br> <b>Source:</b> Terra MODIS(MOD13Q1) at 250m spatial resolution.',
    avl_date_options: [],
    chart: {
      series_name: 'LSWI',
      title: 'LSWI'
    },

    // do not change unless required

    getDefaultSelectedDate: selectLastDateDefault,
    getLayer: getLayerForParamCommon,
    tableValueFormatter: x => x.toFixed(2),

    valid_range: [0, 1],
    histogram_range: [0, 1],
    valueConvertor: x => parseFloat((x / 250.0).toFixed(2)),
    layername: "cite:zsip_layer",
    // styles for each aggregation level
    styles: {
      District: "zsip_ndvi_db",
      Block: "zsip_ndvi_db"
    },
    categories: [{
      val: 0.20,
      range_text: '0.0 - 0.2',
      name: '0.0 - 0.2',
      color: '#a1825a'
    },
    {
      val: 0.30,
      range_text: '0.2 - 0.3',
      name: '0.2 - 0.3',
      color: '#7c9716'
    },
    {
      val: 0.40,
      range_text: '0.3 - 0.4',
      name: '0.3 - 0.4',
      color: '#5a9e03'
    },
    {
      val: 0.50,
      range_text: '0.4 - 0.5',
      name: '0.4 - 0.5',
      color: '#348500'
    },
    {
      val: 0.60,
      range_text: '0.5 - 0.6',
      name: '0.5 - 0.6',
      color: '#187101'
    },
    {
      val: 0.70,
      range_text: '0.6 - 0.7',
      name: '0.6 - 0.7',
      color: '#086300'
    },
    {
      val: 0.80,
      range_text: '0.7 - 0.8',
      name: '0.7 - 0.8',
      color: '#035001'
    },
    {
      val: 1.0,
      range_text: '0.8 - 1.0',
      name: '0.8 - 1.0',
      color: '#002701'
    }

    ]
  },

}