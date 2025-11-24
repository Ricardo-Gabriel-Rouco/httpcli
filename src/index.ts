#!/usr/bin/env node
import { Command } from "commander";
import { runHttpCommand } from "./commands/run-http.ts";

const program = new Command();

program
  .name("httpcli")
  .version("1.0.0")
  .description("CLI HTTP estilo REST Client");

program.addCommand(runHttpCommand);

program.parse();
program.parse();
