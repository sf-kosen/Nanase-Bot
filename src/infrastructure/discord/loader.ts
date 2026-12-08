import fs from "node:fs";
import path from "node:path";
import type { ButtonInteraction, ModalSubmitInteraction } from "discord.js";
import type { Action, Actions } from "../../types/action";
import type { Command } from "../../types/command";
import { LoggerType, log } from "../logger";

export function loadCommands(commandsDir: string, fileType: string): Record<string, Command> {
  log(LoggerType.INFO, "Fetching command...", commandsDir);

  const commands: Record<string, Command> = {};
  if (!fs.existsSync(commandsDir)) throw new Error("Command directory not found.");

  const commandFiles = fs.readdirSync(commandsDir).filter((file) => file.endsWith(fileType));

  for (const file of commandFiles) {
    const command = require(path.resolve(commandsDir, file)).default as Command;
    log(LoggerType.INFO, `  Load: ${command.data.name}`);
    commands[command.data.name] = command;
  }

  return commands;
}

export function loadActions(handlersDir: string, fileType: string): Actions {
  log(LoggerType.INFO, "Fetching handlers...", handlersDir);

  return {
    button: loadActionType<ButtonInteraction>(handlersDir, "button", fileType),
    modal: loadActionType<ModalSubmitInteraction>(handlersDir, "modal", fileType),
  };
}

function loadActionType<InteractionType extends ButtonInteraction | ModalSubmitInteraction>(
  handlersDir: string,
  folder: keyof Actions,
  fileType: string,
): Record<string, Action<InteractionType>> {
  const actions: Record<string, Action<InteractionType>> = {};
  const actionDir = path.resolve(handlersDir, folder);
  if (!fs.existsSync(actionDir)) {
    log(LoggerType.INFO, `  Handler Type: ${folder} (none)`);
    return actions;
  }

  const actionFiles = fs.readdirSync(actionDir).filter((file) => file.endsWith(fileType));
  log(LoggerType.INFO, `  Handler Type: ${folder}`);

  for (const file of actionFiles) {
    const action = require(path.resolve(actionDir, file)).default as Action<InteractionType>;
    log(LoggerType.INFO, `    Load: ${action.data.action}`);
    actions[action.data.action] = action;
  }

  return actions;
}
