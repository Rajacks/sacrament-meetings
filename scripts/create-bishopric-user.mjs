import { Pool } from "pg";
import bcrypt from "bcryptjs";
import { execFileSync } from "node:child_process";

const email = "wardmeetingplanner@gmail.com";

function askHidden(question) {
  const script = `
    $secure = Read-Host -Prompt '${question}' -AsSecureString
    $ptr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure)
    try {
      [Runtime.InteropServices.Marshal]::PtrToStringBSTR($ptr)
    } finally {
      [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($ptr)
    }
  `;

  return execFileSync("powershell.exe", ["-NoProfile", "-Command", script], {
    encoding: "utf8",
  }).trimEnd();
}

async function main() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is not configured.");
  }

  const password = askHidden("Enter your bishopric password");

  if (password.length < 12) {
    throw new Error("Use a password with at least 12 characters.");
  }

  const confirmation = askHidden("Confirm your password");

  if (password !== confirmation) {
    throw new Error("Passwords do not match.");
  }

  const passwordHash = await bcrypt.hash(password, 12);

  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false },
  });

  try {
    const result = await pool.query(
      `INSERT INTO users (email, password_hash, role)
       VALUES ($1, $2, 'bishopric')
       ON CONFLICT (email) DO NOTHING
       RETURNING id, email, role`,
      [email, passwordHash],
    );

    if (result.rowCount === 0) {
      console.log("An account with this email already exists.");
    } else {
      console.log("Bishopric account created successfully!");
      console.log("Email:", result.rows[0].email);
      console.log("Role:", result.rows[0].role);
    }
  } finally {
    await pool.end();
  }
}

main().catch((error) => {
  console.error("Account setup failed:", error.message);
  process.exitCode = 1;
});
