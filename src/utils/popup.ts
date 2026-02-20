import { showToast as vantShowToast, showConfirmDialog, showDialog } from 'vant';

export class Popup {
  /** 轻提示消息 */
  static showToast(message: string, type?: 'success' | 'fail' | 'loading'): void {
    vantShowToast({ message, type: type ?? 'text' });
  }

  /** 确认弹窗（如「是否退出房间」） */
  static showConfirm(options: {
    title?: string;
    message: string;
    onConfirm?: () => void | Promise<void>;
    onCancel?: () => void;
  }): void {
    showConfirmDialog({
      title: options.title,
      message: options.message,
    })
      .then(() => options.onConfirm?.())
      .catch(() => options.onCancel?.());
  }

  /** 错误/信息弹窗（单按钮） */
  static showDialog(options: {
    title?: string;
    message: string;
    onConfirm?: () => void;
  }): void {
    showDialog({
      title: options.title,
      message: options.message,
    }).then(() => options.onConfirm?.());
  }
}
