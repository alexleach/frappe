// Copyright (c) 2026, Frappe Technologies Pvt. Ltd. and Contributors
// MIT License. See license.txt

const SECONDS_PATTERN = /^\d+$/;
const SYSTEM_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}/;
const PHONE_ISD_PREFIX = /^(\+\d+)[\s-]+/;

const VALUE_FORMATTERS = {
	Date: (val) => {
		if (!val) return val;
		return SYSTEM_DATE_PATTERN.test(val) ? val.slice(0, 10) : frappe.datetime.user_to_str(val);
	},
	Datetime: (val) => {
		if (!val) return val;
		return SYSTEM_DATE_PATTERN.test(val)
			? moment.utc(val).format(frappe.defaultDatetimeFormat)
			: frappe.datetime.user_to_str(val);
	},
	Time: (val) => to_system_time(val),
	Int: (val) => cint(val),
	Check: (val) => cint(frappe.utils.string_to_boolean(cstr(val))),
	Float: (val) => flt(val),
	Currency: (val) => flt(val),
	Percent: (val) => flt(val),
	Rating: (val) => flt(val),
	Duration: (val) => to_seconds(val),
	Phone: (val) => cstr(val).trim().replace(PHONE_ISD_PREFIX, "$1-"),
};

export const TIME_FORMATS = () => [frappe.datetime.get_user_time_fmt(), frappe.defaultTimeFormat];

export function to_field_value(df, value) {
	const format = VALUE_FORMATTERS[df.fieldtype];
	return format ? format(value) : value;
}

function to_system_time(value) {
	if (!value) return value;
	const parsed = moment(value, TIME_FORMATS(), true);
	return parsed.isValid() ? parsed.format(frappe.defaultTimeFormat) : value;
}

function to_seconds(value) {
	const text = cstr(value).trim();
	if (!text) return 0;
	if (SECONDS_PATTERN.test(text)) return cint(text);

	const part = (unit) => cint((text.match(new RegExp(`(\\d+)${unit}`)) || [])[1]);
	return frappe.utils.duration_to_seconds(part("d"), part("h"), part("m"), part("s"));
}
