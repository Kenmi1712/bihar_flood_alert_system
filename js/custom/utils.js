// format date to yyyy-mm-dd
function dateToYYYYMMDDString(date) {
    var d = new Date();
    
    // check if date is a string or a date object 
    if (typeof date === 'string') {
        d = new Date(parseInt(date)*1000);
    }
    else if (typeof date === 'number') {
        d = new Date(date*1000);
    }

    month = '' + (d.getMonth() + 1);
    day = '' + d.getDate();
    year = d.getFullYear();

    if (month.length < 2)
        month = '0' + month;
    if (day.length < 2)
        day = '0' + day;

    return [year, month, day].join('-');
}


//format date from yyyy-mm-dd to unixtimestamp
function dateToUnit(date){
    return String(new Date(date).getTime()).substr(0,10);
}