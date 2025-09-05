/* import fs from "fs";
import path from "path";

const structure = {
  src: {
    api: [
      "auth.js",
      "users.js",
      "admin.js",
    ],
    components: {
      auth: [
        "LoginForm.jsx",
        "RegisterForm.jsx",
        "AuthProvider.jsx",
      ],
      users: [
        "UserProfile.jsx",
        "EditProfile.jsx",
        "ChangePassword.jsx",
        "UserList.jsx",
      ],
      shared: [
        "Layout.jsx",
        "Navbar.jsx",
        "ProtectedRoute.jsx",
        "AdminRoute.jsx",
      ],
    },
    pages: {
      ".": [
        "Home.jsx",
        "Login.jsx",
        "Register.jsx",
        "Profile.jsx",
      ],
      admin: [
        "Users.jsx",
        "Dashboard.jsx",
      ],
    },
    hooks: [
      "useAuth.js",
      "useApi.js",
    ],
    context: [
      "AuthContext.jsx",
    ],
    utils: [
      "constants.js",
      "helpers.js",
    ],
  },
};

function createStructure(basePath, contents) {
  Object.entries(contents).forEach(([folder, files]) => {
    const dirPath = path.join(basePath, folder);
    fs.mkdirSync(dirPath, { recursive: true });
    console.log(`Created directory: ${dirPath}`);

    if (Array.isArray(files)) {
      files.forEach((file) => {
        const filePath = path.join(dirPath, file);
        if (!fs.existsSync(filePath)) {
          let content = "";

          if (file === "constants.js") {
            content = `export const API_BASE_URL = "http://localhost:3000/api";`;
          } else if (file === "helpers.js") {
            content = `export function formatDate(date) {\n  return new Date(date).toLocaleDateString();\n}`;
          } else if (file.endsWith(".jsx")) {
            const name = path.basename(file, ".jsx");
            content = `export default function ${name}() {\n  return <div>${name}</div>;\n}`;
          }

          fs.writeFileSync(filePath, content, "utf8");
          console.log(`Created file: ${filePath}`);
        }
      });
    } else if (typeof files === "object") {
      createStructure(dirPath, files);
    }
  });
}

const root = "src";
if (!fs.existsSync(root)) {
  fs.mkdirSync(root, { recursive: true });
}
createStructure(root, structure["src"]);

console.log("React frontend structure created successfully!");
 */