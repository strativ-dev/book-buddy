const path = require("path");

module.exports = () => ({
  entry: {
    admin: path.resolve(__dirname, "spa/admin/Admin.jsx"),
    public: path.resolve(__dirname, "spa/public.jsx"),
  },
  output: {
    filename: "[name].js",
    path: path.resolve(__dirname, "spa/build"),

    clean: true,
  },
  module: {
    rules: [
      {
        test: /\.jsx?$/,
        use: {
          loader: "babel-loader",
          options: {
            presets: ["@babel/preset-react"],
          },
        },
      },
    ],
  },
  resolve: {
    extensions: [".js", ".jsx"],
    alias: {
      "@": path.resolve(__dirname, "spa"),
    },
  },

  mode: "development",
});
