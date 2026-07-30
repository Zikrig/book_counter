import * as vscode from "vscode";
import { BookCounter } from "./achievements";

let counter: BookCounter | undefined;

export async function activate(
  context: vscode.ExtensionContext
): Promise<void> {
  counter = new BookCounter(context);
  context.subscriptions.push({
    dispose: () => counter?.dispose(),
  });
  await counter.activate();
}

export function deactivate(): void {
  counter?.dispose();
  counter = undefined;
}
