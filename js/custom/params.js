import { get_available_dates } from "./gs-client-0.3.js";

//Function to select last date from given array of dates.
function selectLastDateDefault(avlDates) {
  return avlDates[avlDates.length - 1];
}

//Function to range of color.Used where category values are integer/float
export function get_color_ramp(param, type) {
  // valid range lower bound with minimum color of categories 0
  var min_val = Number.MIN_VALUE;
  // var min_val = 0.001
  var color_arr = [];

  //push minimum value in color arr

  if (!type) {
    var prev_val = param.valid_range[0];

    param.categories.forEach((x, index) => {
      if (param.mapValueConvertor) {
        color_arr.push(
          { val: param.mapValueConvertor(prev_val) - min_val, color: x.color },
          { val: param.mapValueConvertor(x.val), color: x.color }
        );
      } else {
        color_arr.push(
          { val: prev_val - min_val, color: x.color },
          { val: x.val, color: x.color }
        );
      }

      prev_val = x.val;
    });
  } else if (type == "mid") {
    var prevval = "";

    param.categories.forEach((x, index) => {
      if (index != 0) {
        prevval = param.categories[index - 1].val;
        color_arr.push({ val: (x.val + prevval) / 2, color: x.color });
      }
    });
  }

  console.log("Color ramp is:_", color_arr);
  return color_arr;
}

//Function to return color for categorical string.
export function get_color_map(param) {
  var color_map = {};

  param.categories.forEach((x) => {
    color_map[x.val] = x.color;
  });

  return color_map;
}

export var rainfallOptions = ["IMD", "GSMAP"];

function build_cropsown(is_seasonal) {
  return {
    not_zonal: true,
    entity_class: "State",
    param_id: is_seasonal ? "95" : "94",
    name:
      "Percent Crop Sown Area " +
      (is_seasonal
        ? " (w.r.t total season normal)"
        : " (w.r.t corr. week last year)"),
    order: 21,
    isSeasonal: is_seasonal,
    paramgroup: "Crop Sown Area",
    param_type: "categorical_maxval",
    param_description:
      "Percent crop sown area w.r.t " +
      (is_seasonal
        ? " total season crop sown area."
        : " crop sown area till corresponding week of last year."),
    avl_date_options: [],
    chart: {
      series_name:
        "Percent Crop Sown Area " +
        (is_seasonal
          ? " (w.r.t total season normal)"
          : " (w.r.t corr. week last year)"),
      title:
        "Percent Crop Sown Area " +
        (is_seasonal
          ? " (w.r.t total season normal)"
          : " (w.r.t corr. week last year)"),
    },

    // do not change unless required

    getDefaultSelectedDate: selectLastDateDefault,

    tableValueFormatter: (x) => x.toFixed(2),

    valid_range: [0, 999],
    histogram_range: [0, 100],
    histogram_from_category: true,
    valueConvertor: (x) => x,

    categories: [
      {
        val: 25,
        range_text: "Less than 25%",
        name: "Less than 25%",
        color: "#800000",
      },
      {
        val: 50,
        range_text: "25% to 50%",
        name: "25% to 50%",
        color: "#ff0000",
      },
      {
        val: 70,
        range_text: "50% to 70%",
        name: "50% to 70%",
        color: "#e16b40",
      },
      {
        val: 90,
        range_text: "70% to 90%",
        name: "70% to 90%",
        color: "#87be55",
      },
      {
        val: 100,
        range_text: "90% to 100%",
        name: "90% to 100%",
        color: "#4a8d54",
      },
      {
        val: 999,
        range_text: "More than 100%",
        name: "More than 100%",
        color: "#1c6026",
      },
    ],
  };
}

function buildWeeklyRainfallConfig(param_id, rainfall_source) {
  var source_description =
    "IMD gridded rainfall data at 0.25 degree spatial resolution.";

  if (rainfall_source != "IMD") {
    source_description = "GSMAP-ISRO at 0.1 degree resolution.";
  }

  return {
    param_id: param_id,
    order: 13,
    isSeasonal: true,
    is_not_show: true,
    rainfall_source: rainfall_source,
    name: "Weekly Rainfall (mm)",
    paramgroup: "Rainfall",
    is_derived_param: false,
    param_description: `Weekly rainfall in mm. <br><br> <b>Source:</b>  ${source_description}`,
    avl_date_options: [],
    chart: {
      series_name: "Weekly Rainfall",
      title: "Weekly Rainfall",
    },

    // do not change unless required

    getDefaultSelectedDate: selectLastDateDefault,

    tableValueFormatter: (x) => x.toFixed(2),

    valid_range: [-100, 9999],
    histogram_range: [-100, 200],
    histogram_from_category: true,

    categories: [
      {
        val: 0,
        range_text: "No Rain",
        name: "No Rain",
        color: "#cccccc",
      },
      {
        val: 5,
        range_text: "Less than 5",
        name: "< 5",
        color: Colors.LIGHTRED,
      },
      {
        val: 10,
        range_text: "5 to 10",
        name: "5 - 10",
        color: Colors.RED,
      },
      {
        val: 20,
        range_text: "10 to 20",
        name: "10 - 20",
        color: Colors.ORANGE,
      },
      {
        val: 30,
        range_text: "20 to 30",
        name: "20 - 30",
        color: Colors.YELLOW,
      },
      {
        val: 60,
        range_text: "30 to 60",
        name: "30 - 60",
        color: Colors.LIME,
      },
      {
        val: 100,
        range_text: "60 to 100",
        name: "60 - 100",
        color: Colors.GREEN,
      },
      {
        val: 150,
        range_text: "100 to 150",
        name: "100 - 150",
        color: Colors.LIGHTBLUE,
      },
      {
        val: 999,
        range_text: "More than 150",
        name: "> 150",
        color: Colors.NAVYBLUE,
      },
    ],
  };
}

function build_rainfall_deviation_daily(param_id, rainfall_source, order) {
  var source_description =
    "IMD gridded rainfall data at 0.25 degree spatial resolution.";

  if (rainfall_source != "IMD") {
    source_description = "GSMAP-ISRO at 0.1 degree resolution.";
  }

  return {
    param_id: param_id,
    order: order,
    name: "Cumulative Rainfall Deviation(%) ",
    rainfall_source: rainfall_source,
    isSeasonal: true,
    paramgroup: "Rainfall",
    is_derived_param: true,
    param_description: `RF Deviation is an indicator which expresses the deviation of current rainfall from the normal rainfall, since the start of season. Normal rainfall is calculated as average rainfall of same period from 1980 to previous year. <br><br> <b>Source:</b>  ${source_description}`,
    avl_date_options: [],
    chart: {
      series_name: "Rainfall Deviation",
      title: "Rainfall Deviation",
    },

    // do not change unless required

    getDefaultSelectedDate: selectLastDateDefault,

    tableValueFormatter: (x) => x.toFixed(2),

    valid_range: [-101, 9999],
    histogram_range: [-101, 200],

    categories: [
      {
        val: -100,
        range_text: "-100",
        name: "No Rain",
        color: "#cccccc",
      },
      {
        val: -60,
        range_text: "-99 to -60",
        name: "Large Deficient",
        color: "#ffff41",
      },
      {
        val: -20,
        range_text: "-59 to -20",
        name: "Deficient",
        color: "#ff0017",
      },
      {
        val: 19.999,
        range_text: "-19 to 19",
        name: "Normal",
        color: "#00ff57",
      },
      {
        val: 59.999,
        range_text: "20 to 59",
        name: "Excess",
        color: "#49cdeb",
      },
      {
        val: 9999,
        range_text: "> 60",
        name: "Large Excess",
        color: "#2196d0",
      },
    ],
  };
}

function build_rainfall_deviation(param_id, rainfall_source, order, is_weekly) {
  return {
    param_id: param_id,
    order: order,
    name:
      "Cumulative Rainfall Deviation(%) " +
      (!is_weekly ? "(Updated Fortnightly)" : ""),
    rainfall_source: rainfall_source,
    is_derived_param: true,
    param_description: `RF Deviation is an indicator which expresses the deviation of current rainfall and normal rainfall as percentage of normal rainfall since 1st June. <br><br> <b>Source:</b>  ${rainfall_source} at 0.1 degree spatial resolution.`,
    avl_date_options: [],
    chart: {
      series_name: "Rainfall Deviation",
      title: "Rainfall Deviation",
    },

    // do not change unless required

    getDefaultSelectedDate: selectLastDateDefault,

    tableValueFormatter: (x) => x.toFixed(2),

    valid_range: [-100, 9999],
    histogram_range: [-100, 20],

    categories: [
      {
        val: -40,
        range_text: "< -40",
        name: "< -40",
        color: Colors.LIGHTRED,
      },
      {
        val: -20,
        range_text: "-40 to -20",
        name: "-40 - -20",
        color: Colors.RED,
      },
      {
        val: -10,
        range_text: "-20 to -10",
        name: "-20 - -10",
        color: Colors.ORANGE,
      },
      {
        val: 0,
        range_text: "-10 to 0",
        name: "-10-0",
        color: Colors.YELLOW,
      },
      {
        val: 10,
        range_text: "0 to 10",
        name: "0-10",
        color: Colors.LIME,
      },
      {
        val: 20,
        range_text: "10 to 20",
        name: "10-20",
        color: Colors.GREEN,
      },
      {
        val: 40,
        range_text: "20 to 40",
        name: "20-40",
        color: Colors.LIGHTBLUE,
      },
      {
        val: 999,
        range_text: "> 40",
        name: "> 40",
        color: Colors.NAVYBLUE,
      },
    ],
  };
}

function build_RZSM(param_id, title_suffix) {
  return {
    param_id: param_id,
    order: title_suffix == " 15D" ? 65 : 41,
    is_derived_param: true,
    name:
      "Root Zone Soil Moisture Deviation " +
      (title_suffix == " 15D" ? "(FN)" : "(Weekly)"),
    paramgroup: "Moisture Based",
    param_description: `Deviation of Root Zone Soil Moisture calculated as a percentage deviation with respect to normal. <br><br> <strong>Data source:</strong> SMAP L4 Global 3-hourly 9km EASE-Grid Surface and Root Zone Soil Moisture Geophysical Data V007`,
    avl_date_options: [],
    chart: {
      series_name: "Root Zone Soil Moisture",
      title: "Root Zone Soil Moisture",
    },

    // do not change unless required

    getDefaultSelectedDate: selectLastDateDefault,
    tableValueFormatter: (x) => x.toFixed(2),

    valid_range: [-999, 999],
    histogram_range: [-30, 30],
    histogram_from_category: true,

    categories: [
      {
        val: -30,
        range_text: "Less than -30",
        name: "Severe",
        color: Colors.RED,
      },
      {
        val: -10,
        range_text: "Less than -10",
        name: "Moderate ",
        color: Colors.YELLOW,
      },
      {
        val: 999,
        range_text: "More than -10",
        name: "Normal",
        color: Colors.GREEN,
      },
    ],
  };
}

function build_SPI(param_id, rainfall_source, order, is_weekly) {
  return {
    param_id: param_id,
    // order: 2,
    order: order,
    is_not_show: is_weekly ? true : false,
    is_derived_param: true,
    rainfall_source: rainfall_source,
    rainfall_source_send_in_args: false,
    name:
      "Standard Precipitation Index - 1 Month " + (!is_weekly ? "(FN)" : ""),
    param_description: `Standardized Precipitation Index (SPI) expresses the actual rainfall of last one month as a standardized departure with respect to rainfall probability distribution function of the corresponding period in previous years. The positive SPI indicating greater than median precipitation and negative values indicating less than median precipitation.  <br><br> <b>Source:</b>  ${rainfall_source} at 0.1 degree spatial resolution.`,
    avl_date_options: [],
    chart: {
      series_name: "SPI",
      title: "SPI",
    },

    // do not change unless required

    getDefaultSelectedDate: selectLastDateDefault,
    tableValueFormatter: (x) => x.toFixed(2),

    valid_range: [-99, 99],
    histogram_range: [0, 1],
    histogram_from_category: true,

    categories: [
      {
        val: -2,
        range_text: "Less than -2",
        name: "Extremely Dry",
        color: Colors.LIGHTRED,
      },
      {
        val: -1.5,
        range_text: "-2 to -1.5",
        name: "Severely Dry",
        color: Colors.RED,
      },
      {
        val: -1,
        range_text: "-1.5 to -1",
        name: "Moderately Dry",
        color: Colors.ORANGE,
      },
      {
        val: 0,
        range_text: "-1 to 0",
        name: "Mildly Dry",
        color: Colors.YELLOW,
      },
      {
        val: 1,
        range_text: "0 to 1",
        name: "Mildly Wet",
        color: Colors.LIME,
      },
      {
        val: 1.5,
        range_text: "1 to 1.50",
        name: "Moderately Wet",
        color: Colors.GREEN,
      },
      {
        val: 2,
        range_text: "1.50 to 2",
        name: "Severely Wet",
        color: Colors.LIGHTBLUE,
      },
      {
        val: 999,
        range_text: "More than 2",
        name: "Extremely Wet",
        color: Colors.NAVYBLUE,
      },
    ],
  };
}

function build_trigger1_rf_spi(param_id, rainfall_source, order, is_weekly) {
  return {
    param_id: param_id,
    // order: 5,
    is_not_show: true,
    order: is_weekly ? 66 : 166,
    rainfall_source: rainfall_source,
    paramgroup: "Rainfall",
    name:
      "Trigger-1 (Rainfall Deviation / SPI)" +
      (!is_weekly ? "(Updated Fortnightly)" : ""),
    onlyMonsoon: true,
    highlighted: true,
    paramgroup: "Rainfall",
    param_description:
      "Trigger-1 indicates whether the area is selected for the next step of drought assessment based on mandatory indicators i.e. Rainfall Deviation / SPI and Dryspell. <br><br> <b>Source:</b>  As per Drought Manual 2020.",
    avl_date_options: [],
    is_derived_param: true,
    param_type: "categorical_string",
    chart: {
      series_name: "Trigger-1 (RFDev)",
      title: "Trigger-1 (RFDev)",
    },

    // do not change unless required

    getDefaultSelectedDate: selectLastDateDefault,
    // this function formats the value in the table
    tableValueFormatter: (x) => x,

    categories: [
      {
        val: "Yes",
        range_text: "Yes",
        name: "Yes",
        color: Colors.RED,
      },
      {
        val: "No",
        range_text: "No",
        name: "No",
        color: Colors.GREEN,
      },
      {
        val: null,
        range_text: "No Data",
        name: "No Data",
        color: Colors.LIGHTGREY,
      },
    ],
  };
}

function build_trigger1_2W(
  param_id,
  rainfall_source,
  order,
  is_weekly,
  is_rfdev
) {
  var rain_param = is_rfdev ? "RF Dev." : "SPI";

  return {
    param_id: param_id,
    rainfall_source: rainfall_source,
    is_not_show: !is_weekly,
    isSeasonal: true,
    order: order,
    name:
      "Trigger-1 (" +
      rain_param +
      " + Dry Spell 2 Week)" +
      (!is_weekly ? "(Updated Fortnightly)" : ""),
    onlyMonsoon: true,
    trigger_no: 1,
    paramgroup: rain_param == "SPI" ? null : "Rainfall",
    is_rfdev: is_rfdev,
    param_description:
      "Trigger-1 indicates whether the area is selected for the next step of drought assessment based on mandatory indicators i.e. Rainfall Deviation / SPI and Dryspell. <br><br> <b>Source:</b>  As per Drought Manual 2020.",
    avl_date_options: [],
    is_derived_param: true,
    param_type: "categorical_string",
    chart: {
      series_name: "Trigger-1 (" + rain_param + " + Dry Spell)- 2 Week",
      title: "Trigger-1 (" + rain_param + " + Dry Spell)- 2 Week",
    },

    // do not change unless required

    getDefaultSelectedDate: selectLastDateDefault,
    // this function formats the value in the table
    tableValueFormatter: (x) => x,

    categories: [
      {
        val: "Yes",
        range_text: "Yes",
        name: "Yes",
        color: Colors.RED,
      },
      {
        val: "No",
        range_text: "No",
        name: "No",
        color: Colors.GREEN,
      },
      {
        val: null,
        range_text: "No Data",
        name: "No Data",
        color: Colors.LIGHTGREY,
      },
    ],
  };
}

function build_trigger1_3W(
  param_id,
  rainfall_source,
  order,
  is_weekly,
  is_rfdev
) {
  var rain_param = is_rfdev ? "RF Dev." : "SPI";

  return {
    param_id: param_id,
    // order: 3,
    order: order,
    isSeasonal: true,
    rainfall_source: rainfall_source,
    trigger_no: 1,
    is_rfdev: is_rfdev,
    name:
      "Trigger-1 (" +
      rain_param +
      " + Dry Spell 3 Week)" +
      (!is_weekly ? "(Updated Fortnightly)" : ""),
    onlyMonsoon: true,
    paramgroup: rain_param == "SPI" ? null : "Rainfall",
    param_description:
      "Trigger-1 indicates whether the area is selected for the next step of drought assessment based on mandatory indicators i.e. Rainfall Deviation / SPI and Dryspell. <br><br> <b>Source:</b>  As per Drought Manual 2020.",
    avl_date_options: [],
    is_derived_param: true,
    param_type: "categorical_string",
    chart: {
      series_name: "Trigger-1 (" + rain_param + " + Dry Spell) - 3 Week",
      title: "Trigger-1 (" + rain_param + " + Dry Spell)  - 3 Week",
    },

    // do not change unless required

    getDefaultSelectedDate: selectLastDateDefault,

    // this function formats the value in the table
    tableValueFormatter: (x) => x,

    categories: [
      {
        val: "Yes",
        range_text: "Yes",
        name: "Yes",
        color: Colors.RED,
      },
      {
        val: "No",
        range_text: "No",
        name: "No",
        color: Colors.GREEN,
      },
      {
        val: null,
        range_text: "No Data",
        name: "No Data",
        color: Colors.LIGHTGREY,
      },
    ],
  };
}

function build_trigger1_4W(
  param_id,
  rainfall_source,
  order,
  is_weekly,
  is_rfdev
) {
  var rain_param = is_rfdev ? "RF Dev." : "SPI";

  return {
    param_id: param_id,
    // order: 2,
    order: order,
    isSeasonal: true,
    rainfall_source: rainfall_source,
    trigger_no: 1,
    is_rfdev: is_rfdev,
    is_derived_param: true,
    name:
      "Trigger-1 (" +
      rain_param +
      " + Dry Spell 4 Week)" +
      (!is_weekly ? "(Updated Fortnightly)" : ""),
    onlyMonsoon: true,
    paramgroup: rain_param == "SPI" ? null : "Rainfall",
    param_description:
      "Trigger-1 indicates whether the area is selected for the next step of drought assessment based on mandatory indicators i.e. Rainfall Deviation / SPI and Dryspell. <br><br> <b>Source:</b>  As per Drought Manual 2020.",
    avl_date_options: [],
    param_type: "categorical_string",
    chart: {
      series_name: "Trigger-1 (" + rain_param + " + Dry Spell)",
      title: "Trigger-1 (" + rain_param + " + Dry Spell)",
    },

    // do not change unless required
    getDefaultSelectedDate: selectLastDateDefault,
    // this function formats the value in the table
    tableValueFormatter: (x) => x,

    categories: [
      {
        val: "Yes",
        range_text: "Yes",
        name: "Yes",
        color: Colors.RED,
      },
      {
        val: "No",
        range_text: "No",
        name: "No",
        color: Colors.GREEN,
      },
      {
        val: null,
        range_text: "No Data",
        name: "No Data",
        color: Colors.LIGHTGREY,
      },
    ],
  };
}

function build_trigger2_no_irr(param_id, rainfall_source) {
  return {
    param_id: param_id,
    order: 14,
    rainfall_source: rainfall_source,
    trigger_no: 2,
    name: "Trigger-2 Drought (Impact Indicators)",
    highlighted: true,
    is_derived_param: true,
    param_description:
      "Impact Indicators indicate Severe, Moderate and Normal categority of drought after considering the Trigger-1, Agriculture, Remote Sensing, Soil Moisture and Hydrology Indicator(Out of 4 any 3). <br><br> <b>Source:</b>  As per Drought Manual 2020.",
    avl_date_options: [],
    histogram_from_category: true,

    param_type: "categorical_string",
    chart: {
      series_name: "Mandatory Indicators Result",
      title: "Mandatory Indicators Result",
    },

    // do not change unless required

    getDefaultSelectedDate: selectLastDateDefault,
    // this function formats the value in the table
    tableValueFormatter: (x) => x,

    categories: [
      {
        val: "Severe",
        range_text: "Severe",
        name: "Severe",
        color: Colors.RED,
      },
      {
        val: "Moderate",
        range_text: "Moderate",
        name: "Moderate",
        color: Colors.YELLOW,
      },
      {
        val: "Normal",
        range_text: "Normal",
        name: "Normal",
        color: Colors.GREEN,
      },
      {
        val: null,
        range_text: "No Data",
        name: "No Data",
        color: Colors.LIGHTGREY,
      },
    ],
  };
}

function build_trigger2(param_id, rainfall_source) {
  return {
    param_id: param_id,
    order: 16,
    rainfall_source: rainfall_source,
    trigger_no: 2,
    name: "Trigger-2 Drought (Impact Indicators + Irrigation %)",
    highlighted: true,
    is_derived_param: true,
    param_description:
      "Trigger-2 Indicators indicate Severe, Moderate and Normal categority of drought after considering the Trigger-1 Parameters, Impact Indicators and Irrigation percentage. <br><br> <b>Source:</b>  As per Drought Manual 2020.",
    avl_date_options: [],
    param_type: "categorical_string",
    chart: {
      series_name: "Trigger-2 Indicators Result",
      title: "Trigger-2 Indicators Result",
    },

    // do not change unless required

    getDefaultSelectedDate: selectLastDateDefault,

    // this function formats the value in the table
    tableValueFormatter: (x) => x,

    categories: [
      {
        val: "Severe",
        range_text: "Severe",
        name: "Severe",
        color: Colors.RED,
      },
      {
        val: "Moderate",
        range_text: "Moderate",
        name: "Moderate",
        color: Colors.YELLOW,
      },
      {
        val: "Normal",
        range_text: "Normal",
        name: "Normal",
        color: Colors.GREEN,
      },
      {
        val: null,
        range_text: "No Data",
        name: "No Data",
        color: Colors.LIGHTGREY,
      },
    ],
  };
}

function build_cumulative_rainfall_1d(param_id, rainfall_source) {
  var source_description =
    "IMD gridded rainfall data at 0.25 degree spatial resolution.";

  if (rainfall_source != "IMD") {
    source_description = "GSMAP-ISRO at 0.1 degree resolution.";
  }

  return {
    param_id: param_id,
    order: 0,
    rainfall_source: rainfall_source,
    rainfall_source_send_in_args: false,
    isSeasonal: true,
    name: "Cumulative Rainfall (mm)",
    paramgroup: "Rainfall",
    is_derived_param: true,
    // rainfall_source :rainfallOptions[0],
    param_description: `Cumulative rainfall since start of season.<br><br> <b>Source:</b>  ${source_description} `,
    avl_date_options: [],
    chart: {
      series_name: "Cumulative Rainfall (mm)",
      title: "Cumulative Rainfall (mm)",
    },

    // do not change unless required

    getDefaultSelectedDate: selectLastDateDefault,

    tableValueFormatter: (x) => x.toFixed(2),

    valid_range: [-100, 999999],
    histogram_range: [0, 1000],
    categories: [
      {
        val: 0,
        range_text: "No Rain",
        name: "No Rain",
        color: "#CCCCCC",
      },
      {
        val: 100,
        range_text: "< 100",
        name: "< 100",
        color: Colors.LIGHTRED,
      },
      {
        val: 200,
        range_text: "100 to 200",
        name: "100 - 200",
        color: Colors.RED,
      },
      {
        val: 300,
        range_text: "200 to 300",
        name: "200 - 300",
        color: Colors.ORANGE,
      },
      {
        val: 500,
        range_text: "300 to 500",
        name: "300 - 500",
        color: Colors.YELLOW,
      },
      {
        val: 600,
        range_text: "500 to 600",
        name: "500 - 600",
        color: Colors.LIME,
      },
      {
        val: 750,
        range_text: "600 to 750",
        name: "600 - 750",
        color: Colors.GREEN,
      },
      {
        val: 900,
        range_text: "750 to 900",
        name: "750 - 900",
        color: Colors.LIGHTBLUE,
      },
      {
        val: 10000,
        range_text: "> 1000",
        name: "> 1000",
        color: Colors.NAVYBLUE,
      },
    ],

    // categories: [{
    //   val: -100,
    //   range_text: 'Equal to -100',
    //   name: 'No Rain',
    //   color: Colors.GREY
    // }, {
    //   val: -60,
    //   range_text: '-99 to -60',
    //   name: 'Large Deficient',
    //   color: Colors.RED
    // },
    // {
    //   val: -20,
    //   range_text: '-60 to -20',
    //   name: 'Deficient',
    //   color: Colors.YELLOW
    // },
    // {
    //   val: 999,
    //   range_text: 'More than -20',
    //   name: 'Normal',
    //   color: Colors.GREEN
    // }
    // ]
  };
}

function build_rainfall_trend(param_id, rainfall_source) {
  var source_description =
    "IMD gridded rainfall data at 0.25 degree spatial resolution.";

  if (rainfall_source != "IMD") {
    source_description = "GSMAP-ISRO at 0.1 degree resolution.";
  }

  return {
    param_id: param_id,
    order: 14,
    isSeasonal: true,
    rainfall_source: rainfall_source,
    rainfall_source_send_in_args: true,
    name: "Weekly Rainfall Deviation (%)",
    paramgroup: "Rainfall",
    is_derived_param: true,
    // rainfall_source :rainfallOptions[0],
    param_description: `RF Deviation is an indicator which expresses the deviation of current rainfall from the normal rainfall for same period. Normal rainfall is calculated as average rainfall of same period from 1980 to previous year. <br><br> <b>Source:</b>  ${source_description}`,
    avl_date_options: [],
    chart: {
      series_name: "Rainfall Deviation",
      title: "Rainfall Deviation",
    },

    // do not change unless required

    getDefaultSelectedDate: selectLastDateDefault,

    tableValueFormatter: (x) => x.toFixed(2),

    valid_range: [-100, 9999],
    histogram_range: [-100, 100],
    categories: [
      {
        val: -100,
        range_text: "-100",
        name: "No Rain",
        color: "#cccccc",
      },
      {
        val: -60,
        range_text: "-99 to -60",
        name: "Large Deficient",
        color: "#ffff41",
      },
      {
        val: -20,
        range_text: "-59 to -20",
        name: "Deficient",
        color: "#ff0017",
      },
      {
        val: 19.999,
        range_text: "-19 to 19",
        name: "Normal",
        color: "#00ff57",
      },
      {
        val: 59.999,
        range_text: "20 to 59",
        name: "Excess",
        color: "#49cdeb",
      },
      {
        val: 9999,
        range_text: "> 60",
        name: "Large Excess",
        color: "#2196d0",
      },
    ],

    // categories: [{
    //   val: -100,
    //   range_text: 'Equal to -100',
    //   name: 'No Rain',
    //   color: Colors.GREY
    // }, {
    //   val: -60,
    //   range_text: '-99 to -60',
    //   name: 'Large Deficient',
    //   color: Colors.RED
    // },
    // {
    //   val: -20,
    //   range_text: '-60 to -20',
    //   name: 'Deficient',
    //   color: Colors.YELLOW
    // },
    // {
    //   val: 999,
    //   range_text: 'More than -20',
    //   name: 'Normal',
    //   color: Colors.GREEN
    // }
    // ]
  };
}

export var paramsDict = {
  50063: build_cumulative_rainfall_1d("50063", "IMD"),
  50064: build_cumulative_rainfall_1d("50064", "GSMAP"),
  "50054:IMD": build_rainfall_trend("50054", "IMD"),
  "50054:GSMAP": build_rainfall_trend("50054", "GSMAP"),
  74: buildWeeklyRainfallConfig("74", "GSMAP"),
  76: buildWeeklyRainfallConfig("76", "IMD"),
  20: {
    param_id: "20",
    name: "NDVI",
    order: 62,
    param_type: "categorical_maxval",
    param_description:
      "NDVI is derived using the formula (NIR – Red) / (NIR + Red), where NIR and Red are the reflectance in visible and near infrared channels in satellite image. NDVI is sensitive to the density and vigor of crops. Its  values  range from 0.2 to 0.6 for green vegetation and  higher index values are associated with greater green leaf area and biomass.<br><br> <b>Source:</b> Terra MODIS (MOD13Q1) at 250m spatial resolution.",
    avl_date_options: [],
    chart: {
      series_name: "NDVI",
      title: "NDVI",
    },

    // do not change unless required

    getDefaultSelectedDate: selectLastDateDefault,
    tableValueFormatter: (x) => x.toFixed(2),

    valid_range: [0, 1],
    histogram_range: [0, 1],
    valueConvertor: (x) => parseFloat((x / 250.0).toFixed(2)),
    mapValueConvertor: (x) => parseFloat(x * 250).toFixed(2),

    // styles for each aggregation level

    categories: [
      {
        val: 0.2,
        range_text: "0.0 - 0.2",
        name: "0.0 - 0.2",
        color: "#a1825a",
      },
      {
        val: 0.3,
        range_text: "0.2 - 0.3",
        name: "0.2 - 0.3",
        color: "#7c9716",
      },
      {
        val: 0.4,
        range_text: "0.3 - 0.4",
        name: "0.3 - 0.4",
        color: "#5a9e03",
      },
      {
        val: 0.5,
        range_text: "0.4 - 0.5",
        name: "0.4 - 0.5",
        color: "#348500",
      },
      {
        val: 0.6,
        range_text: "0.5 - 0.6",
        name: "0.5 - 0.6",
        color: "#187101",
      },
      {
        val: 0.7,
        range_text: "0.6 - 0.7",
        name: "0.6 - 0.7",
        color: "#086300",
      },
      {
        val: 0.8,
        range_text: "0.7 - 0.8",
        name: "0.7 - 0.8",
        color: "#035001",
      },
      {
        val: 1.0,
        range_text: "0.8 - 1.0",
        name: "0.8 - 1.0",
        color: "#002701",
      },
      {
        val: null,
        range_text: "No Data",
        name: "No Data",
        color: Colors.LIGHTGREY,
      },
    ],
  },
  78: {
    param_id: "78",
    name: "Soil Moisture Index",
    is_not_show: true,
    order: 13,
    param_type: "categorical_maxval",
    param_description: "Top of the soil moisture upto root depth.",
    avl_date_options: [],
    chart: {
      series_name: "Root Zone Soil Moisture",
      title: "Root Zone Soil Moisture",
    },

    // do not change unless required

    getDefaultSelectedDate: selectLastDateDefault,
    tableValueFormatter: (x) => {
      if (x > 1) x = 1;
      return x.toFixed(2);
    },

    valid_range: [0, 1],
    histogram_range: [0, 1],
    // valueConvertor: x => parseFloat((x / 250.0).toFixed(2)),
    // mapValueConvertor : x => parseFloat(x*250).toFixed(2),

    // styles for each aggregation level

    categories: [
      {
        val: 0.5,
        range_text: "Less than 0.50",
        name: "Severe",
        color: Colors.RED,
      },
      {
        val: 0.75,
        range_text: "0.50 to 0.75",
        name: "Moderate",
        color: Colors.YELLOW,
      },
      {
        val: 999,
        range_text: "More than 0.75",
        name: "Normal",
        color: Colors.GREEN,
      },
    ],
  },
  50000: {
    param_id: "50000",
    is_derived_param: true,
    name: "NDVI Yearly Trend",
    order: 64,
    is_slope: true,
    avl_date_options: [],
    show_years: {
      enabled: true,
      start_year: 2000,
      end_year: 2018,
      selected_year: 2000,
    },
    param_description:
      "This represents the slope of the regression line drawn by filtering the NDVI values since the selected year on the same month and the same date as the target date.",
    avl_date_options: [],
    chart: {
      series_name: "NDVI Yearly Trend",
      title: "NDVI Yearly Trend",
    },
    histogram_from_category: true,

    // do not change unless required

    getDefaultSelectedDate: selectLastDateDefault,
    tableValueFormatter: (x) => x.toFixed(4),
    valid_range: [-1, 1],
    histogram_range: [-0.03, 0.03],

    // styles for each aggregation level

    categories: [
      {
        val: -0.01,
        range_text: "-0.03 - -0.01",
        name: "-0.03 - -0.01",
        color: "#ff0000",
      },
      {
        val: -0.005,
        range_text: "-0.01 - -0.005",
        name: "-0.01 - -0.005",
        color: "#febf4c",
      },
      {
        val: -0.0,
        range_text: "-0.005- 0",
        name: "-0.005 - 0",
        color: "#a1825a",
      },
      {
        val: 0.00125,
        range_text: "0 - 0.00125",
        name: "0 - 0.00125",
        color: "#7c9716",
      },
      {
        val: 0.00025,
        range_text: "0.00125 - 0.0025",
        name: "0.00125 - 0.0025",
        color: "#5a9e03",
      },
      {
        val: 0.0035,
        range_text: "0.0025 - 0.0035",
        name: "0.0025 - 0.0035",
        color: "#348500",
      },
      {
        val: 0.005,
        range_text: "0.0035 - 0.005",
        name: "0.0035 - 0.005",
        color: "#187101",
      },
      {
        val: 0.01,
        range_text: "0.005 - 0.01",
        name: "0.005 - 0.01",
        color: "#086300",
      },
      {
        val: 0.03,
        range_text: "0.01 - 0.03",
        name: "0.01 - 0.03",
        color: "#035001",
      },
      // {
      //   val: 0.03,
      //   range_text: '0.03 - 1',
      //   name: '0.03 - 1',
      //   color: '#002701'
      // }
    ],
  },

  73: {
    param_id: "73",
    order: 1,
    is_not_show: true,
    name: "Standard Precipitation Index (not to display)",
    param_description:
      "Standardized Precipitation Index (SPI) expresses the actual rainfall as a standardized departure with respect to rainfall probability distribution function. The positive SPI indicating greater than median precipitation and negative values indicating less than median precipitation.  <br><br> <b>Source:</b>  GSMAP at 0.1 degree spatial resolution.",
    avl_date_options: [],
    chart: {
      series_name: "SPI",
      title: "SPI",
    },

    // do not change unless required

    getDefaultSelectedDate: selectLastDateDefault,
    tableValueFormatter: (x) => x.toFixed(2),

    valid_range: [-99, 99],
    histogram_range: [0, 1],
    histogram_from_category: true,

    categories: [
      {
        val: -2,
        range_text: "Less than -2",
        name: "Extremely Dry",
        color: Colors.LIGHTRED,
      },
      {
        val: -1.5,
        range_text: "-2 to -1.5",
        name: "Severely Dry",
        color: Colors.RED,
      },
      {
        val: -1,
        range_text: "-1.5 to -1",
        name: "Moderately Dry",
        color: Colors.ORANGE,
      },
      {
        val: 0,
        range_text: "-1 to 0",
        name: "Mildly Dry",
        color: Colors.YELLOW,
      },
      {
        val: 1,
        range_text: "0 to 1",
        name: "Mildly Wet",
        color: Colors.LIME,
      },
      {
        val: 1.5,
        range_text: "1 to 1.50",
        name: "Moderately Wet",
        color: Colors.GREEN,
      },
      {
        val: 2,
        range_text: "1.50 to 2",
        name: "Severely Wet",
        color: Colors.LIGHTBLUE,
      },
      {
        val: 999,
        range_text: "More than 2",
        name: "Extremely Wet",
        color: Colors.NAVYBLUE,
      },
    ],
  },

  90: {
    param_id: "90",
    order: 1,
    is_not_show: true,
    name: "Standard Precipitation Index (not to display)",
    param_description:
      "Standardized Precipitation Index (SPI) expresses the actual rainfall as a standardized departure with respect to rainfall probability distribution function. The positive SPI indicating greater than median precipitation and negative values indicating less than median precipitation.  <br><br> <b>Source:</b>  GSMAP at 0.1 degree spatial resolution.",
    avl_date_options: [],
    chart: {
      series_name: "SPI",
      title: "SPI",
    },

    // do not change unless required

    getDefaultSelectedDate: selectLastDateDefault,
    tableValueFormatter: (x) => x.toFixed(2),

    valid_range: [-9999, 9999],
    histogram_range: [-9999, 9999],

    categories: [],
  },

  49: {
    param_id: "49",
    order: 1,
    is_not_show: true,
    name: "Standard Precipitation Index (not to display)",
    param_description:
      "Standardized Precipitation Index (SPI) expresses the actual rainfall as a standardized departure with respect to rainfall probability distribution function. The positive SPI indicating greater than median precipitation and negative values indicating less than median precipitation.  <br><br> <b>Source:</b>  GSMAP at 0.1 degree spatial resolution.",
    avl_date_options: [],
    chart: {
      series_name: "SPI",
      title: "SPI",
    },

    // do not change unless required

    getDefaultSelectedDate: selectLastDateDefault,
    tableValueFormatter: (x) => x.toFixed(2),

    valid_range: [-9999, 9999],
    histogram_range: [-9999, 9999],

    categories: [],
  },

  96: {
    param_id: "96",
    order: 1,
    is_not_show: true,
    name: "RF Gamma 1W GSMAP (not to display)",
    param_description: "",
    avl_date_options: [],
    chart: {
      series_name: "RF Gamma",
      title: "RF Gamma",
    },

    // do not change unless required

    getDefaultSelectedDate: selectLastDateDefault,
    tableValueFormatter: (x) => x.toFixed(2),

    valid_range: [-9999, 9999],
    histogram_range: [-9999, 9999],

    categories: [],
  },

  97: {
    param_id: "97",
    order: 1,
    is_not_show: true,
    name: "RF Gamma 1W IMD (not to display)",
    param_description: "",
    avl_date_options: [],
    chart: {
      series_name: "RF Gamma",
      title: "RF Gamma",
    },

    // do not change unless required

    getDefaultSelectedDate: selectLastDateDefault,
    tableValueFormatter: (x) => x.toFixed(2),

    valid_range: [-9999, 9999],
    histogram_range: [-9999, 9999],

    categories: [],
  },

  92: {
    param_id: "92",
    order: 1,
    is_not_show: true,
    name: "Standard Precipitation Index (not to display)",
    param_description:
      "Standardized Precipitation Index (SPI) expresses the actual rainfall as a standardized departure with respect to rainfall probability distribution function. The positive SPI indicating greater than median precipitation and negative values indicating less than median precipitation.  <br><br> <b>Source:</b>  GSMAP at 0.1 degree spatial resolution.",
    avl_date_options: [],
    chart: {
      series_name: "SPI",
      title: "SPI",
    },

    // do not change unless required

    getDefaultSelectedDate: selectLastDateDefault,
    tableValueFormatter: (x) => x.toFixed(2),

    valid_range: [-999, 999],
    histogram_range: [-999, 999],

    categories: [],
  },

  33: {
    param_id: "33",
    order: 1,
    is_not_show: true,
    name: "Standard Precipitation Index (not to display)",
    param_description:
      "Standardized Precipitation Index (SPI) expresses the actual rainfall as a standardized departure with respect to rainfall probability distribution function. The positive SPI indicating greater than median precipitation and negative values indicating less than median precipitation.  <br><br> <b>Source:</b>  GSMAP at 0.1 degree spatial resolution.",
    avl_date_options: [],
    chart: {
      series_name: "SPI",
      title: "SPI",
    },

    // do not change unless required

    getDefaultSelectedDate: selectLastDateDefault,
    tableValueFormatter: (x) => x.toFixed(2),

    valid_range: [-99, 99],
    histogram_range: [0, 1],
    histogram_from_category: true,

    categories: [],
  },
  38: {
    param_id: "38",
    order: 15,
    name: "Irrigated Area (Above 75%)",
    param_description:
      "If Irrigation percentage is above 75% then in Trigger-2 Drought category can be changed from Severe to Moderate and Moderate to Normal. <br><br> <b>Source:</b>  MNCFC.",
    avl_date_options: [],
    chart: {
      series_name: "Irrigation % Result",
      title: "Irrigation % Result",
    },

    // do not change unless required

    getDefaultSelectedDate: selectLastDateDefault,
    tableValueFormatter: (x) => (x >= 0.75 ? "Yes" : "No"),

    histogram_from_category: true,

    valid_range: [0, 1],
    histogram_range: [0, 1],

    categories: [
      {
        val: 0.749999999999,
        range_text: "No",
        name: "No",
        color: Colors.RED,
      },
      {
        val: 1,
        range_text: "Yes",
        name: "Yes",
        color: Colors.GREEN,
      },
      {
        val: null,
        range_text: "No Data",
        name: "No Data",
        color: Colors.LIGHTGREY,
      },
    ],
  },
  41: {
    param_id: "41",
    order: 0,
    is_not_show: true,
    name: "Cumulative Rainfall 15D",
    param_description:
      "RF Deviation is an indicator which expresses the deviation of current rainfall and normal rainfall as percentage of normal rainfall since 1st June. <br><br> <b>Source:</b>  GSMAP at 0.1 degree spatial resolution.",
    avl_date_options: [],
    chart: {
      series_name: "Rainfall Deviation",
      title: "Rainfall Deviation",
    },

    // do not change unless required

    getDefaultSelectedDate: selectLastDateDefault,

    tableValueFormatter: (x) => x.toFixed(2),

    valid_range: [-100, 9999],
    histogram_range: [-60, 20],
  },
  105: {
    param_id: "105",
    order: 0,
    is_not_show: true,
    name: "Cumulative Rainfall 15D",
    param_description:
      "RF Deviation is an indicator which expresses the deviation of current rainfall and normal rainfall as percentage of normal rainfall since 1st June. <br><br> <b>Source:</b>  GSMAP at 0.1 degree spatial resolution.",
    avl_date_options: [],
    chart: {
      series_name: "Rainfall Deviation",
      title: "Rainfall Deviation",
    },

    // do not change unless required

    getDefaultSelectedDate: selectLastDateDefault,

    tableValueFormatter: (x) => x.toFixed(2),

    valid_range: [-100, 9999],
    histogram_range: [-60, 20],
  },
  40: {
    param_id: "41",
    order: 0,
    is_not_show: true,
    name: "Cumulative Rainfall 15D",
    param_description:
      "RF Deviation is an indicator which expresses the deviation of current rainfall and normal rainfall as percentage of normal rainfall since 1st June. <br><br> <b>Source:</b>  GSMAP at 0.1 degree spatial resolution.",
    avl_date_options: [],
    chart: {
      series_name: "Rainfall Deviation",
      title: "Rainfall Deviation",
    },

    // do not change unless required

    getDefaultSelectedDate: selectLastDateDefault,

    tableValueFormatter: (x) => x.toFixed(2),

    valid_range: [-100, 9999],
    histogram_range: [-60, 20],
  },
  98: {
    param_id: "98",
    order: 0,
    is_not_show: true,
    name: "Rainfall 1D IMD (only for dates)",
    param_description:
      "RF Deviation is an indicator which expresses the deviation of current rainfall and normal rainfall as percentage of normal rainfall since 1st June. <br><br> <b>Source:</b>  GSMAP at 0.1 degree spatial resolution.",
    avl_date_options: [],
    chart: {
      series_name: "Rainfall Deviation",
      title: "Rainfall Deviation",
    },

    // do not change unless required

    getDefaultSelectedDate: selectLastDateDefault,

    tableValueFormatter: (x) => x.toFixed(2),

    valid_range: [-100, 9999],
    histogram_range: [-60, 20],
  },
  99: {
    param_id: "99",
    order: 0,
    is_not_show: true,
    name: "Rainfall 1D GSMAP (only for dates)",
    param_description:
      "RF Deviation is an indicator which expresses the deviation of current rainfall and normal rainfall as percentage of normal rainfall since 1st June. <br><br> <b>Source:</b>  GSMAP at 0.1 degree spatial resolution.",
    avl_date_options: [],
    chart: {
      series_name: "Rainfall Deviation",
      title: "Rainfall Deviation",
    },

    // do not change unless required

    getDefaultSelectedDate: selectLastDateDefault,

    tableValueFormatter: (x) => x.toFixed(2),

    valid_range: [-100, 9999],
    histogram_range: [-60, 20],
  },
  71: {
    param_id: "41",
    order: 0,
    is_not_show: true,
    name: "Cumulative Rainfall 15D",
    param_description:
      "RF Deviation is an indicator which expresses the deviation of current rainfall and normal rainfall as percentage of normal rainfall since 1st June. <br><br> <b>Source:</b>  GSMAP at 0.1 degree spatial resolution.",
    avl_date_options: [],
    chart: {
      series_name: "Rainfall Deviation",
      title: "Rainfall Deviation",
    },

    // do not change unless required

    getDefaultSelectedDate: selectLastDateDefault,

    tableValueFormatter: (x) => x.toFixed(2),

    valid_range: [-100, 9999],
    histogram_range: [-60, 20],
  },
  42: {
    param_id: "42",
    name: "Crop Sown Area",
    is_not_show: true,
    order: 6,
    param_description:
      "The extent of sowing is an important indicator of the spread and severity of drought. Sowing operations are linked to rainfall and availability of water during initial growth stage. <br><br> <b>Source:</b>  Sentinel-2(A/B) at 10m spatial resolution.",
    avl_date_options: [],
    chart: {
      series_name: "Crop Sown Area",
      title: "Crop Sown Area",
    },

    // do not change unless required

    getDefaultSelectedDate: selectLastDateDefault,
    tableValueFormatter: (x) => x.toFixed(2),

    valid_range: [0.0, 999],
    histogram_range: [0.5, 1.5],

    categories: [
      {
        val: 0.75,
        range_text: "Less than 0.75",
        name: "Severe",
        color: Colors.RED,
      },
      {
        val: 0.85,
        range_text: "0.75 to 0.85",
        name: "Moderate",
        color: Colors.YELLOW,
      },
      {
        val: 999,
        range_text: "More than 0.85",
        name: "Normal",
        color: Colors.GREEN,
      },
      {
        val: null,
        range_text: "No Data",
        name: "No Data",
        color: Colors.LIGHTGREY,
      },
    ],
  },
  47: {
    param_id: "47",
    name: "LSWI",
    order: 63,
    param_type: "categorical_maxval",
    param_description:
      "LSWI is derived using the formula (NIR – SWIR) / (NIR + SWIR), where NIR and SWIR are the reflectance in  near infrared channels and short-wave infrared channels in satellite image. LSWI is sensitive to the total amount of liquid water in vegetation and its soil background. <br><br> <b>Source:</b> Terra MODIS (MOD13Q1) at 250m spatial resolution.",
    avl_date_options: [],
    chart: {
      series_name: "LSWI",
      title: "LSWI",
    },

    // do not change unless required

    getDefaultSelectedDate: selectLastDateDefault,

    tableValueFormatter: (x) => x.toFixed(2),

    valid_range: [-1, 1],
    histogram_range: [-0.2, 1],
    valueConvertor: (x) => parseFloat(((x - 125) / 100.0).toFixed(2)),
    mapValueConvertor: (x) => parseFloat(x * 100 + 125).toFixed(2),

    categories: [
      {
        val: -0.0,
        range_text: "-0.2 to -0.0",
        name: "-0.2 to 0.0",
        color: "#e9d1bc",
      },
      {
        val: 0.1,
        range_text: "0.0 to 0.1",
        name: "0.0 to 0.1",
        color: "#d3b08c",
      },
      {
        val: 0.2,
        range_text: "0.1 to 0.2",
        name: "0.1 to 0.2",
        color: "#a59c55",
      },
      {
        val: 0.3,
        range_text: "0.2 to 0.3",
        name: "0.2 to 0.3",
        color: "#7c9716",
      },
      {
        val: 0.4,
        range_text: "0.3 to 0.4",
        name: "0.3 to 0.4",
        color: "#348500",
      },
      {
        val: 0.5,
        range_text: "0.4 to 0.5",
        name: "0.4 to 0.5",
        color: "#187101",
      },
      {
        val: 0.6,
        range_text: "0.5 to 0.6",
        name: "0.5 to 0.6",
        color: "#086300",
      },
      {
        val: 1.0,
        range_text: "0.6 to 1.0",
        name: "0.6 to 1.0",
        color: "#065300",
      },
    ],
  },
  // '52': {
  //   param_id: '52',
  //   order: 12,
  //   name: 'Percentage Available Soil Moisture',
  //   param_description: 'Here, SWI is used as surrogate indicator of Percentage Available Soil Moisture (PASM). Soil Wetness Index (SWI), which gives an idea where the current value of Soil Wetness is placed within the extreme values (minimum and maximum) in the historical datasets normalized to a scale of 0 – 100. <br><br> <b>Source:</b> SMAP at 0.125 degree spatial resolution.',
  //   avl_date_options: [],
  //   chart: {
  //     series_name: 'PASM',
  //     title: 'PASM'
  //   },

  //   // do not change unless required

  //   getDefaultSelectedDate: selectLastDateDefault,
  //   tableValueFormatter: x => x.toFixed(2),

  //   invalidVal: '-999',
  //   valid_range: [0, 1],

  //   categories: [{
  //     val: 0.50,
  //     range_text: 'Less than 0.50',
  //     name: 'Severe',
  //     color: Colors.RED
  //   },
  //   {
  //     val: 0.75,
  //     range_text: '0.50 to 0.75',
  //     name: 'Moderate',
  //     color: Colors.YELLOW
  //   },
  //   {
  //     val: 999,
  //     range_text: 'More than 0.75',
  //     name: 'Normal',
  //     color: Colors.GREEN
  //   }
  //   ]
  // },
  102: {
    not_zonal: true,
    entity_class: "Reservoir",
    param_id: "102",
    name: "Reservoir Storage Index (%)",
    order: 51,
    paramgroup: "Hydrology Based",
    param_type: "categorical_maxval",
    param_description:
      "Percentage deviation of storage volume of reservoir w.r.t average storage volume. <br><br> <strong>Data source:</strong> Central Water Commission (CWC) weekly report.",
    avl_date_options: [],
    chart: {
      series_name: "RSI",
      title: "RSI",
    },

    // do not change unless required

    getDefaultSelectedDate: selectLastDateDefault,

    tableValueFormatter: (x) => x.toFixed(0),

    valid_range: [-200, 5000],
    //histogram_range: [-100, -20],
    histogram_from_category: true,
    valueConvertor: (x) => x,

    categories: [
      {
        val: -60,
        range_text: "Less than -60%",
        name: "Extreme",
        color: "#800000",
      },
      {
        val: -40,
        range_text: "-40% to -60%",
        name: "Severe",
        color: "#ff0000",
      },
      {
        val: -30,
        range_text: "-30% to -40%",
        name: "Moderate",
        color: "#e16b40",
      },
      {
        val: -20,
        range_text: "-20% to -30%",
        name: "Mild",
        color: "#87be55",
      },
      {
        val: 5000,
        range_text: "More than -20%",
        name: "Normal",
        color: "#1c6026",
      },
    ],
  },
  94: build_cropsown(false),
  95: build_cropsown(true),
  61: {
    not_zonal: true,
    param_id: "61",
    order: 100,
    name: "Agricultural Contingency Plan",
    paramgroup: "Agricultural Contingency Plan",
    param_description: "Agricultural Contingency Plan",
    avl_date_options: [],
    param_type: "categorical_string",
    chart: {
      series_name: "Contingency",
      title: "Contingency Plan",
    },

    // do not change unless required
    getDefaultSelectedDate: selectLastDateDefault,
    // this function formats the value in the table
    tableValueFormatter: (x) => x,
    categories: [
      {
        val: "Yes",
        range_text: "Yes",
        name: "Yes",
        color: Colors.GREEN,
      },
      {
        val: "No",
        range_text: "No",
        name: "No",
        color: "#FFFFFF",
      },
    ],
  },
  // '50045': build_rainfall_deviation('50045','IMD',1),
  // '50001': build_rainfall_deviation('50001','GSMAP',1),

  50065: build_rainfall_deviation_daily("50065", "IMD", 12),
  50066: build_rainfall_deviation_daily("50066", "GSMAP", 12),
  //'50061': build_rainfall_deviation('50061','GSMAP',12, true),

  50004: {
    param_id: "50004",
    order: 31,
    name: "NDVI Deviation",
    paramgroup: "Remote Sensing Based",
    is_derived_param: true,
    param_description:
      "NDVI Deviation is an indicator which expresses the deviation of current NDVI and normal NDVI (by averaging at least 3 recent normal years) as percentage of normal NDVI. <br><br> <b>Source:</b> Terra MODIS (MOD13Q1) at 250m spatial resolution.",
    avl_date_options: [],

    chart: {
      series_name: "NDVI Deviation",
      title: "NDVI Deviation",
    },

    // do not change unless required these are for generating map layer and defult selected date
    getDefaultSelectedDate: selectLastDateDefault,

    tableValueFormatter: (x) => x.toFixed(2),

    valid_range: [-990, 990],
    histogram_range: [-100, 100],

    categories: [
      {
        val: -30,
        range_text: "Less than -30%",
        name: "Severe",
        color: Colors.LIGHTRED,
      },
      {
        val: -20,
        range_text: "-30% to -20%",
        name: "Moderate",
        color: Colors.ORANGE,
      },
      {
        val: -10,
        range_text: "-20% to -10%",
        name: "Mild",
        color: Colors.YELLOW,
      },
      {
        val: 999,
        range_text: "More than -10%",
        name: "Normal",
        color: Colors.GREEN,
      },
    ],
  },
  50005: {
    param_id: "50005",
    order: 32,
    name: "LSWI Deviation",
    is_derived_param: true,
    paramgroup: "Remote Sensing Based",
    param_description:
      "LSWI Deviation is an indicator which expresses the deviation of current LSWI and normal LSWI (by averaging at least 3 recent normal years) as percentage of normal LSWI. <br><br> <b>Source:</b> Terra MODIS (MOD13Q1) at 250m spatial resolution.",
    avl_date_options: [],
    chart: {
      series_name: "LSWI Deviation",
      title: "LSWI Deviation",
    },

    // do not change unless required

    getDefaultSelectedDate: selectLastDateDefault,
    tableValueFormatter: (x) => x.toFixed(2),

    valid_range: [-990, 990],
    histogram_range: [-100, 100],

    categories: [
      {
        val: -30,
        range_text: "Less than -30%",
        name: "Severe",
        color: Colors.LIGHTRED,
      },
      {
        val: -20,
        range_text: "-30% to -20%",
        name: "Moderate",
        color: Colors.ORANGE,
      },
      {
        val: -10,
        range_text: "-20% to -10%",
        name: "Mild",
        color: Colors.YELLOW,
      },
      {
        val: 999,
        range_text: "More than -10%",
        name: "Normal",
        color: Colors.GREEN,
      },
    ],
  },
  50012: {
    param_id: "50012",
    order: 33,
    name: "NDVI Vegetation Condition Index",
    paramgroup: "Remote Sensing Based",
    param_description:
      "The VCI gives an idea where the current value of NDVI is placed within the extreme values (minimum and maximum) in the historical datasets normalized to a scale of 0 – 100%. Lower and higher values indicate bad and good vegetation state conditions, respectively. <br><br> <b>Source:</b> Terra MODIS (MOD13Q1) at 250m spatial resolution.",
    avl_date_options: [],
    is_derived_param: true,
    chart: {
      series_name: "NDVI VCI",
      title: "NDVI VCI",
    },

    // do not change unless required

    getDefaultSelectedDate: selectLastDateDefault,

    tableValueFormatter: (x) => x.toFixed(2),
    valid_range: [0, 100],
    histogram_range: [0, 100],

    categories: [
      {
        val: 40,
        range_text: "Less than 40",
        name: "Severe",
        color: Colors.RED,
      },
      {
        val: 60,
        range_text: "40 to 60",
        name: "Moderate",
        color: Colors.YELLOW,
      },
      {
        val: 999,
        range_text: "More than 60",
        name: "Normal",
        color: Colors.GREEN,
      },
    ],
  },

  50013: {
    param_id: "50013",
    order: 34,
    name: "LSWI Vegetation Condition Index",
    paramgroup: "Remote Sensing Based",
    is_derived_param: true,
    param_description:
      "The VCI gives an idea where the current value of LSWI is placed within the extreme values (minimum and maximum) in the historical datasets normalized to a scale of 0 – 100%. Lower and higher values indicate bad and good vegetation state conditions, respectively. <br><br> <b>Source:</b> Terra MODIS (MOD13Q1) at 250m spatial resolution.",
    avl_date_options: [],
    chart: {
      series_name: "LSWI VCI",
      title: "LSWI VCI",
    },

    // do not change unless required

    getDefaultSelectedDate: selectLastDateDefault,

    tableValueFormatter: (x) => x.toFixed(2),

    valid_range: [0, 100],
    histogram_range: [0, 100],

    categories: [
      {
        val: 40,
        range_text: "Less than 40",
        name: "Severe",
        color: Colors.RED,
      },
      {
        val: 60,
        range_text: "40 to 60",
        name: "Moderate",
        color: Colors.YELLOW,
      },
      {
        val: 999,
        range_text: "More than 60",
        name: "Normal",
        color: Colors.GREEN,
      },
    ],
  },
  //'50039:2W:IMD': build_trigger1_2W('50039:2W','IMD',5),
  //'50039:2W:GSMAP': build_trigger1_2W('50039:2W','GSMAP',5),

  //Updated Weekly
  "50059:2W:IMD": build_trigger1_2W("50059:2W", "IMD", 68, true),
  "50059:2W:GSMAP": build_trigger1_2W("50059:2W", "GSMAP", 68, true),

  "50059:2W:IMD:RF": build_trigger1_2W("50059:2W", "IMD", 17, true, true),
  "50059:2W:GSMAP:RF": build_trigger1_2W("50059:2W", "GSMAP", 17, true, true),

  //'50039:3W:IMD': build_trigger1_3W('50039:3W','IMD',4),
  //'50039:3W:GSMAP': build_trigger1_3W('50039:3W','GSMAP',4),

  //Updated Weekly
  "50059:3W:IMD": build_trigger1_3W("50059:3W", "IMD", 67, true),
  "50059:3W:GSMAP": build_trigger1_3W("50059:3W", "GSMAP", 67, true),

  "50059:3W:IMD:RF": build_trigger1_3W("50059:3W", "IMD", 16, true, true),
  "50059:3W:GSMAP:RF": build_trigger1_3W("50059:3W", "GSMAP", 16, true, true),

  //'50039:4W:IMD': build_trigger1_4W('50039:4W','IMD',3),
  //'50039:4W:GSMAP': build_trigger1_4W('50039:4W','GSMAP',3),

  //Updated Weekly
  "50059:4W:IMD": build_trigger1_4W("50059:4W", "IMD", 66, true),
  "50059:4W:GSMAP": build_trigger1_4W("50059:4W", "GSMAP", 66, true),

  "50059:4W:IMD:RF": build_trigger1_4W("50059:4W", "IMD", 15, true, true),
  "50059:4W:GSMAP:RF": build_trigger1_4W("50059:4W", "GSMAP", 15, true, true),

  //'50040:NoIrr:IMD':build_trigger2_no_irr('50040:NoIrr','IMD'),
  //'50040:NoIrr:GSMAP':build_trigger2_no_irr('50040:NoIrr','GSMAP'),
  //'50040:Irr:IMD': build_trigger2('50040:Irr','IMD'),
  //'50040:Irr:GSMAP': build_trigger2('50040:Irr','GSMAP'),

  //'50037:IMD': build_trigger1_rf_spi('50037','IMD',6),
  //'50037:GSMAP': build_trigger1_rf_spi('50037','GSMAP',6),

  //Updated Weekly
  //'50060:IMD': build_trigger1_rf_spi('50060','IMD',5,true),
  //'50060:GSMAP': build_trigger1_rf_spi('50060','GSMAP',5,true),

  50035: {
    param_id: "50035",
    order: 42,
    name: "Moisture Adequacy Index (MAI) FN",
    is_derived_param: true,
    paramgroup: "Moisture Based",
    param_description:
      "Moisture Adequacy Index (MAI) is a measure for assessing the degree of soil moisture availability to crops. MAI ranges from 0 to 1 corresponding to extreme dry and wet conditions. In absence of actual evapotranspiration data, this index is derived using climatic water balance method which represents rainfall-induced soil moisture availability only and does not consider any changes in moisture availability due to irrigation application.<br><br> <b>Reference:</b>  Steenhuis, T. S., & Van der Molen, W. H. (1986). The Thornthwaite-Mather procedure as a simple engineering method to predict recharge. Journal of Hydrology, 84(3-4), 221-229. <br><br> <b>Source:</b>  SAC & MNCFC Product at 4km resolution.",
    avl_date_options: [],
    chart: {
      series_name: "MAI",
      title: "MAI",
    },

    nodata_label: "Irrigated or sparsely cultivated",

    // do not change unless required

    getDefaultSelectedDate: selectLastDateDefault,
    tableValueFormatter: (x) => x.toFixed(2),

    valid_range: [0, 1],
    histogram_range: [0, 1],

    categories: [
      {
        val: 0.5,
        range_text: "Less than 0.50",
        name: "Severe",
        color: Colors.RED,
      },
      {
        val: 0.75,
        range_text: "0.50 to 0.75",
        name: "Moderate",
        color: Colors.YELLOW,
      },
      {
        val: 999,
        range_text: "More than 0.75",
        name: "Normal",
        color: Colors.GREEN,
      },
    ],
  },

  50067: {
    param_id: "50067",
    order: 42,
    name: "Moisture Adequacy Index (MAI) Weekly",
    is_derived_param: true,
    paramgroup: "Moisture Based",
    param_description:
      "Moisture Adequacy Index (MAI) is a measure for assessing the degree of soil moisture availability to crops. MAI ranges from 0 to 1 corresponding to extreme dry and wet conditions. In absence of actual evapotranspiration data, this index is derived using climatic water balance method which represents rainfall-induced soil moisture availability only and does not consider any changes in moisture availability due to irrigation application.<br><br> <b>Reference:</b>  Steenhuis, T. S., & Van der Molen, W. H. (1986). The Thornthwaite-Mather procedure as a simple engineering method to predict recharge. Journal of Hydrology, 84(3-4), 221-229. <br><br> <b>Source:</b>  SAC & MNCFC Product at 4km resolution.",
    avl_date_options: [],
    chart: {
      series_name: "MAI",
      title: "MAI",
    },

    nodata_label: "Irrigated or sparsely cultivated",

    // do not change unless required

    getDefaultSelectedDate: selectLastDateDefault,
    tableValueFormatter: (x) => x.toFixed(2),

    valid_range: [0, 1],
    histogram_range: [0, 1],

    categories: [
      {
        val: 0.5,
        range_text: "Less than 0.50",
        name: "Severe",
        color: Colors.RED,
      },
      {
        val: 0.75,
        range_text: "0.50 to 0.75",
        name: "Moderate",
        color: Colors.YELLOW,
      },
      {
        val: 999,
        range_text: "More than 0.75",
        name: "Normal",
        color: Colors.GREEN,
      },
    ],
  },

  //'50046': build_SPI('50046','IMD',3),
  //'50038': build_SPI('50038','GSMAP',3),

  50058: build_SPI("50058", "IMD", 61, true),
  50057: build_SPI("50057", "GSMAP", 61, true),

  50055: build_RZSM("50055", " 1W"),
  50056: build_RZSM("50056", " 15D"),
};

function push_date_in_avl_dates(
  param_id,
  value,
  one_or_sixteen = false,
  allowFuture,
  onlyseason
) {
  if (!paramsDict.hasOwnProperty(param_id)) {
    return;
  }

  var label = dateToYYYYMMDDString(value);

  var dt = label.substring(8, 10);
  var oridt = dt;
  var year_month = label.substring(0, 8);
  var month = label.substring(5, 7);
  var year = label.substring(0, 4);
  var new_label,
    new_value,
    new_month,
    new_year = "";

  new_year = year;
  new_month = month;
  //For NDVI LSWI dates are not in 1/16...Code to make dates visible in 1 or 16 at front end
  if (dt <= "16") {
    dt = "16";
    new_label = year_month + dt;
    new_value = dateToUnit(new_label);
  } else {
    dt = "01";
    new_month = parseInt(month) + 1;

    if (new_month > 12) {
      new_month = 1;
      new_month = "0" + String(new_month);
      new_year = parseInt(new_year) + 1;
    }
  }

  new_month =
    String(new_month).length < 2 ? "0" + String(new_month) : new_month;
  new_label = String(new_year) + "-" + new_month + "-" + String(dt);
  new_value = dateToUnit(new_label);

  // changed by pankaj: To server send original value not the modified value because otf implementation may not be aware of 1/16 change..

  if (one_or_sixteen) {
    label = new_label;
    value = value;
  }

  if (onlyseason) {
    if (parseInt(month) < 6) {
      //console.log("season filtering", month, label);
      return;
    } else {
      //console.log("season allowing", month, label);
    }
  }

  if (
    paramsDict[param_id].avl_date_options.filter((x) => x.lbl == label).length <
    1
  ) {
    paramsDict[param_id].avl_date_options.push({
      lbl: label,
      val: value,
      dtstr: label.replace("-", "").replace("-", ""),
    });
    // console.log('checking params', paramsDict[param_id]);
  }
}

//Function to get available dates for all params in paramsDict and insert in respective params.
export async function getAvlDates(selectedAggLevel) {
  var param_id_string = Object.keys(paramsDict);

  var param_arr = param_id_string.filter((param_id) => {
    if (!param_id.includes("500")) {
      return param_id;
    }
  });
  //Fetching dates for all params
  var dates = await get_available_dates({
    geoentity_source_id: selectedAggLevel.id,
    params: param_arr.join(";"),
  });

  for (var [param_id, dt] of Object.entries(dates)) {
    //Check if atleast one date is available
    if (dt.length >= 1) {
      dt.sort((a, b) => a - b);
      //console.log('SORTEDDATES', dt);
      dt.forEach((value) => {
        if (isFinite(value)) {
          if (param_id == "78") {
            push_date_in_avl_dates(param_id, value, false, true);
          } else if (param_id == "73") {
            // 73 is Gamma rf (spi) imd

            push_date_in_avl_dates(param_id, value);

            push_date_in_avl_dates("50046", value);

            push_date_in_avl_dates("50039:2W:IMD", value);
            push_date_in_avl_dates("50039:3W:IMD", value);
            push_date_in_avl_dates("50039:4W:IMD", value);
            push_date_in_avl_dates("50037:IMD", value);
            push_date_in_avl_dates("50040:Irr:IMD", value);
            push_date_in_avl_dates("50040:NoIrr:IMD", value);
          } else if (param_id == "92") {
            //console.log("Datepushcheck 92", new Date(value * 1000))
            push_date_in_avl_dates(param_id, value);
            push_date_in_avl_dates("50055", value);
          } else if (param_id == "90") {
            //console.log("Datepushcheck 90", new Date(value * 1000))
            push_date_in_avl_dates(param_id, value);
            push_date_in_avl_dates("50056", value);
          } else if (param_id == "33") {
            // 33 is Gamma rf (spi) gsmap

            push_date_in_avl_dates(param_id, value);

            push_date_in_avl_dates("50038", value);
            //push_date_in_avl_dates('50040:Irr:GSMAP',value);
            //push_date_in_avl_dates('50040:NoIrr:GSMAP',value);

            push_date_in_avl_dates("50039:2W:GSMAP", value);
            push_date_in_avl_dates("50039:3W:GSMAP", value);
            push_date_in_avl_dates("50039:4W:GSMAP", value);

            push_date_in_avl_dates("50037:GSMAP", value);
            push_date_in_avl_dates("50040:Irr:GSMAP", value);
            push_date_in_avl_dates("50040:NoIrr:GSMAP", value);
          } else if (param_id == "74") {
            push_date_in_avl_dates(param_id, value, false, true);
            push_date_in_avl_dates("50054:GSMAP", value, false, true);
            push_date_in_avl_dates("50061", value);
            push_date_in_avl_dates("50059:2W:GSMAP", value);
            push_date_in_avl_dates("50059:3W:GSMAP", value);
            push_date_in_avl_dates("50059:4W:GSMAP", value);

            push_date_in_avl_dates("50059:2W:GSMAP:RF", value);
            push_date_in_avl_dates("50059:3W:GSMAP:RF", value);
            push_date_in_avl_dates("50059:4W:GSMAP:RF", value);
          } else if (param_id == "105") {
            push_date_in_avl_dates("50067", value, false, true);
          } else if (param_id == "49") {
            push_date_in_avl_dates("50035", value, false, true);
          } else if (param_id == "41") {
            //console.log('date',value,new Date(value*1000));
            push_date_in_avl_dates(param_id, value);
          } else if (param_id == "104") {
            //console.log('date',value,new Date(value*1000));
            push_date_in_avl_dates(param_id, value);
          } else if (param_id == "40") {
            push_date_in_avl_dates(param_id, value);
            push_date_in_avl_dates("50001", value);
          } else if (param_id == "98") {
            //console.log('date',value,new Date(value*1000));
            push_date_in_avl_dates("50063", value, false, false, false);
            push_date_in_avl_dates("50065", value, false, false, false);
          } else if (param_id == "99") {
            push_date_in_avl_dates(param_id, value);
            push_date_in_avl_dates("50064", value, false, false, false);
            push_date_in_avl_dates("50066", value, false, false, false);
          } else if (param_id == "71") {
            push_date_in_avl_dates(param_id, value);
            push_date_in_avl_dates("50045", value);
          } else if (param_id == "76") {
            push_date_in_avl_dates(param_id, value, false, true);
            //push_date_in_avl_dates(param_id,value)
            push_date_in_avl_dates("50054:IMD", value, false, true);
            push_date_in_avl_dates("50062", value);
            push_date_in_avl_dates("50059:2W:IMD", value);
            push_date_in_avl_dates("50059:3W:IMD", value);
            push_date_in_avl_dates("50059:4W:IMD", value);

            push_date_in_avl_dates("50059:2W:IMD:RF", value);
            push_date_in_avl_dates("50059:3W:IMD:RF", value);
            push_date_in_avl_dates("50059:4W:IMD:RF", value);
          } else if (param_id == "20") {
            push_date_in_avl_dates(param_id, value);
            push_date_in_avl_dates("50000", value);
            push_date_in_avl_dates("50004", value, true);
            push_date_in_avl_dates("50012", value, true);
          } else if (param_id == "47") {
            push_date_in_avl_dates(param_id, value);
            push_date_in_avl_dates("50013", value, true);
            push_date_in_avl_dates("50005", value, true);
          } else if (param_id == "96") {
            push_date_in_avl_dates(param_id, value);
            push_date_in_avl_dates("50057", value);

            push_date_in_avl_dates("50060:GSMAP", value);
          } else if (param_id == "97") {
            push_date_in_avl_dates(param_id, value);
            push_date_in_avl_dates("50058", value);

            push_date_in_avl_dates("50060:IMD", value);
          } else {
            push_date_in_avl_dates(param_id, value);
            push_date_in_avl_dates(param_id, value);
          }
        }
      });
    }
  }

  //Get dates for reservoir storage index.G_id : 10

  var RSI_dates = await get_available_dates({
    geoentity_source_id: "10",
    params: "102",
  });

  for (var [param_id, dt] of Object.entries(RSI_dates)) {
    //Check if atleast one date is available
    if (dt.length >= 1) {
      dt.sort((a, b) => a - b);
      dt.forEach((value) => {
        if (isFinite(value)) {
          push_date_in_avl_dates(param_id, value);
        }
      });
    }
  }

  //Loop to sort avl_date options for all param and assign selected date.
  for (var key in paramsDict) {
    //paramsDict[key].avl_date_options = paramsDict[key].avl_date_options.sort(function (a, b) {
    //  let diff = a.val - b.val
    //  return diff > 0 ? b.val - a.val : diff});
    paramsDict[key].selectedDate = paramsDict[key].getDefaultSelectedDate(
      paramsDict[key].avl_date_options
    );
  }
}
