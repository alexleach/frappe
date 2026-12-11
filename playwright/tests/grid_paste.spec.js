import { test, expect } from "../support";

async function paste(input, text) {
	return input.evaluate((el, text) => {
		const clipboardData = new DataTransfer();
		clipboardData.setData("text/plain", text);
		const event = new ClipboardEvent("paste", {
			clipboardData,
			bubbles: true,
			cancelable: true,
		});
		el.dispatchEvent(event);
		return event.defaultPrevented;
	}, text);
}

test.describe("Grid paste", () => {
	test("pasting several rows fills them and cancels the native paste", async ({
		page,
		desk,
	}) => {
		await desk.new_form("Contact");
		const table = page.locator('.frappe-control[data-fieldname="email_ids"]');
		await table.locator(".grid-add-row").click();
		const cell = table.locator('.grid-body [data-fieldname="email_id"]').first();
		await cell.click();
		const input = cell.locator("input");
		await expect(input).toBeFocused();

		const prevented = await paste(input, "a@example.com\n\nc@example.com\n");

		expect(prevented).toBe(true);
		await expect
			.poll(() =>
				page.evaluate(() => cur_frm.doc.email_ids.map((row) => row.email_id || ""))
			)
			.toEqual(["a@example.com", "", "c@example.com"]);
	});

	test("pasted Link titles are stored as the names they show", async ({ page, desk, admin }) => {
		const first_name = `Paste ${Math.random().toString(36).slice(2, 8)}`;
		const user = await admin.insert_doc("User", {
			email: `${first_name.replace(" ", "-").toLowerCase()}@example.com`,
			first_name,
			send_welcome_email: 0,
		});

		await desk.new_form("Assignment Rule");
		await page.evaluate(() =>
			frappe.container.page.frm.set_value("rule", "Weighted Distribution")
		);
		const table = page.locator('.frappe-control[data-fieldname="weighted_users"]');
		await table.locator(".grid-add-row").click();
		const cell = table.locator('.grid-body [data-fieldname="user"]').first();
		await cell.click();
		const input = cell.locator("input");
		await expect(input).toBeFocused();

		await paste(input, `${first_name}\n${first_name.toLowerCase()}\n`);

		await expect
			.poll(() =>
				page.evaluate(() =>
					frappe.container.page.frm.doc.weighted_users.map((d) => d.user)
				)
			)
			.toEqual([user.name, user.name]);
	});
});
