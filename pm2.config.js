module.exports = {
	name: "discord-webhook-proxy",
	script: "index.ts",
    interpreter: "bun",
    env: {
        PATH: `${process.env.HOME}/.bun/bin:${process.env.PATH}`,
    },
	error_file: "/dev/null",
  	out_file: "/dev/null",
}