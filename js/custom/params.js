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
                color_arr.push({ val: param.mapValueConvertor(prev_val) - min_val, color: x.color }, { val: param.mapValueConvertor(x.val), color: x.color });
            } else {
                color_arr.push({ val: prev_val - min_val, color: x.color }, { val: x.val, color: x.color });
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

    // console.log("Color ramp is:_", color_arr);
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
        is_not_show: true,
        entity_class: "State",
        is_not_show: true,
        param_id: is_seasonal ? "95" : "94",
        name: "Percent Crop Sown Area " +
            (is_seasonal ?
                " (w.r.t total season normal)" :
                " (w.r.t corr. week last year)"),
        order: 21,
        isSeasonal: is_seasonal,
        paramgroup: "Crop Sown Area",
        param_type: "categorical_maxval",
        param_description: "Percent crop sown area w.r.t " +
            (is_seasonal ?
                " total season crop sown area." :
                " crop sown area till corresponding week of last year."),
        avl_date_options: [],
        chart: {
            series_name: "Percent Crop Sown Area " +
                (is_seasonal ?
                    " (w.r.t total season normal)" :
                    " (w.r.t corr. week last year)"),
            title: "Percent Crop Sown Area " +
                (is_seasonal ?
                    " (w.r.t total season normal)" :
                    " (w.r.t corr. week last year)"),
        },

        // do not change unless required

        getDefaultSelectedDate: selectLastDateDefault,

        tableValueFormatter: (x) => x.toFixed(2),

        valid_range: [0, 999],
        histogram_range: [0, 100],
        histogram_from_category: true,
        valueConvertor: (x) => x,

        categories: [{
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

        categories: [{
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

        categories: [{
                val: -100,
                range_text: "-100",
                name: "No Rain",
                color: "#cccccc",
            },
            {
                val: -60,
                range_text: "-99 to -60",
                name: "Large Deficient",
                color: "#ff0017",
            },
            {
                val: -20,
                range_text: "-59 to -20",
                name: "Deficient",
                color: "#ffff41",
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
        name: "Cumulative Rainfall Deviation(%) " +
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

        categories: [{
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
        name: "Root Zone Soil Moisture Deviation " +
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

        categories: [{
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
        name: "Standard Precipitation Index - 1 Month " + (!is_weekly ? "(FN)" : ""),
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

        categories: [{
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
        name: "Trigger-1 (Rainfall Deviation / SPI)" +
            (!is_weekly ? "(Updated Fortnightly)" : ""),
        onlyMonsoon: true,
        highlighted: true,
        paramgroup: "Rainfall",
        param_description: "Trigger-1 indicates whether the area is selected for the next step of drought assessment based on mandatory indicators i.e. Rainfall Deviation / SPI and Dryspell. <br><br> <b>Source:</b>  As per Drought Manual 2020.",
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

        categories: [{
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
        name: "Trigger-1 (" +
            rain_param +
            " + Dry Spell 2 Week)" +
            (!is_weekly ? "(Updated Fortnightly)" : ""),
        onlyMonsoon: true,
        trigger_no: 1,
        paramgroup: rain_param == "SPI" ? null : "Rainfall",
        is_rfdev: is_rfdev,
        param_description: "Trigger-1 indicates whether the area is selected for the next step of drought assessment based on mandatory indicators i.e. Rainfall Deviation / SPI and Dryspell. <br><br> <b>Source:</b>  As per Drought Manual 2020.",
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

        categories: [{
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
        name: "Trigger-1 (" +
            rain_param +
            " + Dry Spell 3 Week)" +
            (!is_weekly ? "(Updated Fortnightly)" : ""),
        onlyMonsoon: true,
        paramgroup: rain_param == "SPI" ? null : "Rainfall",
        param_description: "Trigger-1 indicates whether the area is selected for the next step of drought assessment based on mandatory indicators i.e. Rainfall Deviation / SPI and Dryspell. <br><br> <b>Source:</b>  As per Drought Manual 2020.",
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

        categories: [{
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
        name: "Trigger-1 (" +
            rain_param +
            " + Dry Spell 4 Week)" +
            (!is_weekly ? "(Updated Fortnightly)" : ""),
        onlyMonsoon: true,
        paramgroup: rain_param == "SPI" ? null : "Rainfall",
        param_description: "Trigger-1 indicates whether the area is selected for the next step of drought assessment based on mandatory indicators i.e. Rainfall Deviation / SPI and Dryspell. <br><br> <b>Source:</b>  As per Drought Manual 2020.",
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

        categories: [{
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
        param_description: "Impact Indicators indicate Severe, Moderate and Normal categority of drought after considering the Trigger-1, Agriculture, Remote Sensing, Soil Moisture and Hydrology Indicator(Out of 4 any 3). <br><br> <b>Source:</b>  As per Drought Manual 2020.",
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

        categories: [{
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
        param_description: "Trigger-2 Indicators indicate Severe, Moderate and Normal categority of drought after considering the Trigger-1 Parameters, Impact Indicators and Irrigation percentage. <br><br> <b>Source:</b>  As per Drought Manual 2020.",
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

        categories: [{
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
        categories: [{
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
        categories: [{
                val: -100,
                range_text: "-100",
                name: "No Rain",
                color: "#cccccc",
            },
            {
                val: -60,
                range_text: "-99 to -60",
                name: "Large Deficient",
                color: "#ff0017",
            },
            {
                val: -20,
                range_text: "-59 to -20",
                name: "Deficient",
                color: "#ffff41",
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

    906: {
        param_id: "906",
        order: 35,
        // not_zonal: false,
        source_id: "31",
        prefix: "BHRS2P",
        name: "Percentage Area Inundated",
        paramgroup: "Forecast",

        // is_derived_param: false,
        param_description:
          "Percentage area Inundated predicts the proportion of land area expected to be flooded over a specific region over next 2 days.",
        avl_date_options: [],
        chart: {
            series_name: "Percentage Area Inundated ",
            title: "Percentage Area Inundated ",
        },

        // do not change unless required

        getDefaultSelectedDate: selectLastDateDefault,

        tableValueFormatter: (x) => (x*100).toFixed(0),
        valid_range: [0, 1],
        histogram_range: [0,1],
        histogram_from_category: true,
        fill_invalid: true,
        fill_invalid_value: 0,
        auxDataFormatterStCode: function(data) {
            // console.log("datais", data.features.DIST_NAME);
            let data_n=""

            data_n = data.features.DIST_NAME;
            // console.log("datais", data_n);
            let stateNames = "";
            const distName = data.features.DIST_NAME;
            const capitalizedDistName = distName.charAt(0).toUpperCase() + distName.slice(1).toLowerCase();

            // for (var i = 0; i < data.length; i++) {
            //     stateNames = i
            // }
            // //remove last comma from string
            // // stateNames = " Gujarat"
            // ")";
            // console.log("stateNames", stateNames);

            return capitalizedDistName;
        },

        categories: [
            {
                val: 0.1,
                range_text: "0% - 10%",
                name: "0% - 10%",
                color: "#ffffff",
                hide_histogram:true
               
            },
            {
                val: 0.25,
                range_text: "10% - 25%",
                name: "10% - 25%",
                color: "#FDF453",
                
            },
            {
                val: 0.5,
                range_text: "25% to 50%",
                name: "25% to 50%",
                color: "#E16B40",
            },
            {
                val: 0.75,
                range_text: "50% to 75%",
                name: "50% to 75%",
                color: "#FF4646",
            },
            {
                val: 1,
                range_text: "75% - 100%",
                name: "75% - 100%",
                color: "#0000fe",
            }
        ],
    },
    907:{
        param_id: "907",
        order: 35,
        // not_zonal: false,
        source_id: "31",
        prefix: "BHRS2P",
        name: "SAR based flood map",
        paramgroup: "Satellite Observation",

        // is_derived_param: false,
        param_description:
          "SAR based flood map calculated using threshold on SAR data.",
        avl_date_options: [],
        chart: {
            series_name: "Percentage Area Inundated ",
            title: "Percentage Area Inundated ",
        },

        // do not change unless required

        getDefaultSelectedDate: selectLastDateDefault,

        tableValueFormatter: (x) => (x*100).toFixed(0),
        valid_range: [0, 1],
        histogram_range: [0,1],
        histogram_from_category: true,
        fill_invalid: true,
        fill_invalid_value: 0,
        auxDataFormatterStCode: function(data) {
            // console.log("datais", data.features.DIST_NAME);
            let data_n=""

            data_n = data.features.DIST_NAME;
            // console.log("datais", data_n);
            let stateNames = "";
            const distName = data.features.DIST_NAME;
            const capitalizedDistName = distName.charAt(0).toUpperCase() + distName.slice(1).toLowerCase();

            // for (var i = 0; i < data.length; i++) {
            //     stateNames = i
            // }
            // //remove last comma from string
            // // stateNames = " Gujarat"
            // ")";
            // console.log("stateNames", stateNames);

            return capitalizedDistName;
        },

        categories: [
            {
                val: 0.1,
                range_text: "0% - 10%",
                name: "0% - 10%",
                color: "#ffffff",
                hide_histogram:true
               
            },
            {
                val: 0.25,
                range_text: "10% - 25%",
                name: "10% - 25%",
                color: "#FDF453",
                
            },
            {
                val: 0.5,
                range_text: "25% to 50%",
                name: "25% to 50%",
                color: "#E16B40",
            },
            {
                val: 0.75,
                range_text: "50% to 75%",
                name: "50% to 75%",
                color: "#FF4646",
            },
            {
                val: 1,
                range_text: "75% - 100%",
                name: "75% - 100%",
                color: "#0000fe",
            }
        ],
    }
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
    // console.log("Param id and value", param_id, value);

    //Start:Client side handling of week date coming as 7th June and 14th June etc. Deducting 7th june value from the date value.If modulo is zero then return.

    let valueToMinus = 1735065000;
    let valueAfterMinus = value - valueToMinus;
    let valueAfterModulo = valueAfterMinus % 7;

    if (
        (param_id == "76" ||
            param_id == "50054:IMD" ||
            param_id.includes("50059")) &&
        valueAfterModulo == 0
    ) {
        // console.log("Value is", value);
        return;
    }

    //End --Edited on 19-06-2024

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
    

    // if (
    //     paramsDict[param_id].avl_date_options.filter((x) => x.lbl == label).length < 1
    // ) {
    //     // console.log("dates are ", paramsDict);

    //     const dtstr = label.replace(/-/g, "");
    //     let lbl = label + " (next 2 days)";

    //     if (dtstr.startsWith("2024")) {
    //         lbl = "worst case scenerio";
    //     }

    //     // Push the new date
    //     paramsDict[param_id].avl_date_options.push({
    //         lbl: lbl,
    //         val: value,
    //         dtstr: dtstr,
    //     });

    //     // Remove duplicates by dtstr (keep first occurrence)
    //     const seen = new Set();
    //     paramsDict[param_id].avl_date_options = paramsDict[param_id].avl_date_options.filter(item => {
    //         if (seen.has(item.dtstr)) return false;
    //         seen.add(item.dtstr);
    //         return true;
    //     });

    //     // Now retain only:
    //     // - "worst case flood"
    //     // - latest val
    //     const worstCase = paramsDict[param_id].avl_date_options.find(item => item.lbl === "worst case scenerio");
    //     const latest = paramsDict[param_id].avl_date_options.reduce((max, item) => item.val > max.val ? item : max, { val: -Infinity });

    //     // Filter to keep only worst case and latest
    //     paramsDict[param_id].avl_date_options = paramsDict[param_id].avl_date_options.filter(item =>
    //         item.lbl === "worst case scenerio" || item.val === latest.val
    //     );
    // }
    if (
        paramsDict[param_id].avl_date_options.filter((x) => x.lbl == label).length < 1 
    ) {
        const dtstr = label.replace(/-/g, "");

        let lbl = label + (param_id=='906'?" (next 2 days)":'');

        if (dtstr.startsWith("2024")) {
            lbl = "worst case scenerio";
        }

        // Push the new date
        paramsDict[param_id].avl_date_options.push({
            lbl: lbl,
            val: value,
            dtstr: dtstr,
        });

        // Remove duplicates by dtstr (keep first occurrence)
        const seen = new Set();
        paramsDict[param_id].avl_date_options = paramsDict[param_id].avl_date_options.filter(item => {
            if (seen.has(item.dtstr)) return false;
            seen.add(item.dtstr);
            return true;
        });

        if(param_id=='906'){

        console.log("Latest dates unique",paramsDict[param_id].avl_date_options);

        // Now retain only:
        // - "worst case scenerio"
        // - latest two dates
        const worstCase = paramsDict[param_id].avl_date_options.find(item => item.lbl === "worst case scenerio");

        let latestDates = paramsDict[param_id].avl_date_options
            .sort((a, b) => a.val - b.val).slice(paramsDict[param_id].avl_date_options.length-2);
         
        console.log("Latest dates", latestDates)

        latestDates.unshift(worstCase);

        paramsDict[param_id].avl_date_options =  latestDates;

        
        }

        console.log("Latest dates final "+param_id, paramsDict[param_id].avl_date_options)
    }






}

//Function to get available dates for all params in paramsDict and insert in respective params.
export async function getAvlDates(selectedAggLevel) {
    var param_id_string = Object.keys(paramsDict);

    var param_arr = param_id_string.filter((param_id) => {
        if (!param_id.includes("500") &&
            !param_id.includes("110") &&
            !param_id.includes("102") &&
            !param_id.includes("147") &&
            !param_id.includes("145")&&
            !param_id.includes("146")
        ) {
            return param_id;
        }
    });
    //Fetching dates for all params
    var dates = await get_available_dates({
        geoentity_source_id: selectedAggLevel.id,
        params: param_arr.join(";"),
        // from_time:"1685503800"
    });

    for (var [param_id, dt] of Object.entries(dates)) {
        //Check if atleast one date is available
        if (dt.length >= 1) {
            dt.sort((a, b) => a - b);
            if (param_id == "301" || param_id == "302") {
                console.log("befor slice dt", JSON.stringify(dt));
                console.log("new slice dt", JSON.stringify(new Date(dt.pop() * 1000)));
                console.log("new slice dt", JSON.stringify(new Date(dt.pop() * 1000)));
                console.log("sfter slice dt", JSON.stringify(dt));
            } else if (param_id === "305") {
                for (let i = 0; i <= 23; i++) {
                    console.log("popped", i);

                    dt.pop();
                }
            }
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
                    } else if (param_id == "301") {
                        push_date_in_avl_dates(
                            "600301",
                            value - ((value + 11 * 30 * 60) % (60 * 60 * 24))
                        );
                    } else if (param_id == "302") {
                        push_date_in_avl_dates(
                            "600302",
                            value - ((value + 11 * 30 * 60) % (60 * 60 * 24))
                        );
                    } else if (param_id == "305") {
                        push_date_in_avl_dates(
                            "600304",
                            value - ((value + 11 * 30 * 60) % (60 * 60 * 24))
                        );
                        push_date_in_avl_dates(
                            "600305",
                            value - ((value + 11 * 30 * 60) % (60 * 60 * 24))
                        );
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
                        push_date_in_avl_dates("98", value, false, false, false);
                        push_date_in_avl_dates("50063", value, false, false, false);
                        push_date_in_avl_dates("50065", value, false, false, false);
                    } else if (param_id == "112") {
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

    await get_different_source_data_dates("10", "102", "1685503800");
    await get_different_source_data_dates("30", "147", "1685503800");
    await get_different_source_data_dates("25", "145", "1685503800");
    await get_different_source_data_dates("29", "146", "1685503800");

    //get dates for crop sown area
    await get_different_source_data_dates("2", "94", "1685503800");
    await get_different_source_data_dates("2", "95", "1685503800");

    //Getting dates for  Ground water level
    await get_different_source_data_dates("13", "110", "");
    // var RSI_dates = await get_available_dates({
    //   geoentity_source_id: "10",
    //   params: "102",
    // });

    // for (var [param_id, dt] of Object.entries(RSI_dates)) {
    //   //Check if atleast one date is available
    //   if (dt.length >= 1) {
    //     dt.sort((a, b) => a - b);
    //     dt.forEach((value) => {
    //       if (isFinite(value)) {
    //         push_date_in_avl_dates(param_id, value);
    //       }
    //     });
    //   }
    // }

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

async function get_different_source_data_dates(sourceId, params, from_time) {
    var dates = await get_available_dates({
        geoentity_source_id: sourceId,
        params: params,
        from_time: from_time,
    });

    for (var [param_id, dt] of Object.entries(dates)) {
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
}