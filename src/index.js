export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const method = request.method;

    const json = (data, status = 200) =>
      new Response(JSON.stringify(data), {
        status,
        headers: {
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "*",
        },
      });

    if (method === "OPTIONS") {
      return new Response(null, {
        headers: {
          "Access-Control-Allow-Origin": "*",
          "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
          "Access-Control-Allow-Headers": "Content-Type",
        },
      });
    }

    if (url.pathname.startsWith("/api/")) {
      const path = url.pathname.replace(/^\/api\/?/, "");

      try {
        // 1. LOGIN (Supports Employee ID or Email)
        if (path === "login" && method === "POST") {
          const { userId, password } = await request.json();
          if (!userId || !password) {
            return json({ error: "User ID and Password required" }, 400);
          }

          const user = await env.DB.prepare(
            `SELECT * FROM employees WHERE (LOWER(employee_id) = LOWER(?) OR LOWER(email) = LOWER(?)) AND password = ?`
          )
            .bind(userId.trim(), userId.trim(), password.trim())
            .first();

          if (!user) {
            return json({ error: "Invalid User ID or Password" }, 401);
          }

          delete user.password;
          return json({ success: true, user });
        }

        // 2. GET ALL EMPLOYEES
        if (path === "employees" && method === "GET") {
          const { results } = await env.DB.prepare(
            `SELECT employee_id, full_name, designation, joining_date, contact, email FROM employees ORDER BY rowid ASC`
          ).all();
          return json(results);
        }

        // 3. REGISTER EMPLOYEE
        if (path === "employees" && method === "POST") {
          const emp = await request.json();
          const exists = await env.DB.prepare(
            `SELECT employee_id FROM employees WHERE employee_id = ?`
          )
            .bind(emp.employeeId.trim())
            .first();

          if (exists) {
            return json({ error: "Employee ID already exists." }, 400);
          }

          await env.DB.prepare(
            `INSERT INTO employees (employee_id, full_name, designation, joining_date, contact, email, password)
             VALUES (?, ?, ?, ?, ?, ?, ?)`
          )
            .bind(
              emp.employeeId.trim(),
              emp.fullName.trim(),
              emp.designation.trim(),
              emp.joiningDate.trim(),
              emp.contact.trim(),
              emp.email.trim(),
              emp.password.trim()
            )
            .run();

          return json({ success: true, message: "Employee registered successfully." });
        }

        // 4. SEPARATE / REMOVE EMPLOYEE
        if (path.startsWith("employees/") && method === "DELETE") {
          const empId = decodeURIComponent(path.split("/")[1]);
          await env.DB.batch([
            env.DB.prepare(`DELETE FROM employees WHERE employee_id = ?`).bind(empId),
            env.DB.prepare(`DELETE FROM attendance WHERE employee_id = ?`).bind(empId),
          ]);
          return json({ success: true, message: `Employee ${empId} removed from system.` });
        }

        // 5. GET ATTENDANCE FOR SPECIFIC DATE
        if (path === "attendance" && method === "GET") {
          const dateStr = url.searchParams.get("date");
          const { results: employees } = await env.DB.prepare(
            `SELECT employee_id, full_name, designation FROM employees`
          ).all();
          const { results: attRows } = await env.DB.prepare(
            `SELECT employee_id, status FROM attendance WHERE att_date = ?`
          )
            .bind(dateStr)
            .all();

          const map = {};
          attRows.forEach((r) => (map[r.employee_id] = r.status));

          const merged = employees.map((e) => ({
            employeeId: e.employee_id,
            fullName: e.full_name,
            designation: e.designation,
            status: map[e.employee_id] || "Pending",
          }));

          return json(merged);
        }

        // 6. BULK MARK ATTENDANCE
        if (path === "attendance/bulk" && method === "POST") {
          const { date, selections } = await request.json();
          const stmts = selections.map((s) =>
            env.DB.prepare(
              `INSERT INTO attendance (att_date, employee_id, status)
               VALUES (?, ?, ?)
               ON CONFLICT(att_date, employee_id) DO UPDATE SET status = excluded.status`
            ).bind(date, s.employeeId, s.status)
          );

          if (stmts.length > 0) await env.DB.batch(stmts);
          return json({ success: true, message: "Attendance marked successfully." });
        }

        // 7. SUMMARY PIVOT MATRIX & ANALYTICS
        if (path === "summary" && method === "GET") {
          const year = parseInt(url.searchParams.get("year"), 10);
          const month = parseInt(url.searchParams.get("month"), 10);
          const daysInMonth = new Date(year, month, 0).getDate();
          const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);
          const monthPrefix = `${year}-${String(month).padStart(2, "0")}`;

          const { results: employees } = await env.DB.prepare(
            `SELECT employee_id, full_name, designation FROM employees`
          ).all();
          const { results: attRows } = await env.DB.prepare(
            `SELECT att_date, employee_id, status FROM attendance WHERE att_date LIKE ?`
          )
            .bind(`${monthPrefix}-%`)
            .all();

          const attMap = {};
          attRows.forEach((r) => {
            const day = parseInt(r.att_date.split("-")[2], 10);
            attMap[`${day}_${r.employee_id}`] = r.status.toUpperCase();
          });

          const totals = { P: 0, A: 0, L: 0, WO: 0 };
          const dailyStats = days.map((d) => ({ day: d, P: 0, A: 0, L: 0, WO: 0 }));

          const matrix = employees.map((emp) => {
            const empTotals = { P: 0, A: 0, L: 0, WO: 0 };
            const dayStatuses = days.map((day, idx) => {
              const st = attMap[`${day}_${emp.employee_id}`] || "";
              if (st === "P") {
                empTotals.P++;
                totals.P++;
                dailyStats[idx].P++;
              } else if (st === "A") {
                empTotals.A++;
                totals.A++;
                dailyStats[idx].A++;
              } else if (st === "L") {
                empTotals.L++;
                totals.L++;
                dailyStats[idx].L++;
              } else if (st === "W/O" || st === "WO") {
                empTotals.WO++;
                totals.WO++;
                dailyStats[idx].WO++;
              }
              return st;
            });

            return {
              employeeId: emp.employee_id,
              fullName: emp.full_name,
              designation: emp.designation,
              days: dayStatuses,
              totals: empTotals,
            };
          });

          return json({ year, month, days, matrix, totals, dailyStats });
        }

        // 8. HOLIDAYS (GET & ADD)
        if (path === "holidays" && method === "GET") {
          const { results } = await env.DB.prepare(
            `SELECT hol_date as date, name FROM holidays ORDER BY hol_date ASC`
          ).all();
          return json(results);
        }

        if (path === "holidays" && method === "POST") {
          const { date, name } = await request.json();
          await env.DB.prepare(
            `INSERT INTO holidays (hol_date, name) VALUES (?, ?) ON CONFLICT(hol_date) DO UPDATE SET name = excluded.name`
          )
            .bind(date, name)
            .run();
          return json({ success: true });
        }

        return json({ error: "Route not found" }, 404);
      } catch (err) {
        return json({ error: err.message }, 500);
      }
    }

    return env.ASSETS.fetch(request);
  },
};
