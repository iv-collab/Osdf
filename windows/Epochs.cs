using System;
using System.Drawing;
using System.IO;
using System.Reflection;
using System.Runtime.Versioning;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

[assembly: AssemblyTitle("Empire Skirmish · Battle Ranks")]
[assembly: AssemblyProduct("Empire Skirmish · Battle Ranks")]
[assembly: AssemblyDescription("Empire Skirmish · Battle Ranks for Windows")]
[assembly: AssemblyVersion("2.11.0.0")]
[assembly: AssemblyFileVersion("2.11.0.0")]
[assembly: TargetFramework(".NETFramework,Version=v4.7.2")]

namespace EpochsDesktop
{
    internal static class Program
    {
        internal const string Title = "Empire Skirmish · Battle Ranks";
        internal const string RuntimeHelp = "This game needs the Microsoft Edge WebView2 Runtime. " +
            "Install the official Evergreen Standalone Installer (x64) for your version of Windows, then launch the game again. " +
            "See Read me.txt for the Microsoft download page.";

        [STAThread]
        private static void Main()
        {
            Application.EnableVisualStyles();
            Application.SetCompatibleTextRenderingDefault(false);
            string baseDir = AppDomain.CurrentDomain.BaseDirectory;
            foreach (string file in new [] { "Microsoft.Web.WebView2.Core.dll", "Microsoft.Web.WebView2.WinForms.dll",
                "WebView2Loader.dll", @"Data\empire.html" })
            {
                if (File.Exists(Path.Combine(baseDir, file))) continue;
                ShowError("Missing " + file + ".\r\n\r\nUse Extract All on the downloaded ZIP, then start Empire Skirmish.exe from the extracted folder.");
                return;
            }
            try { RunGame(); }
            catch (Exception ex) { ShowError("The game could not start.\r\n\r\n" + ex.Message); }
        }

        // Keep assembly loading separate so launching an unextracted EXE has a useful error.
        [System.Runtime.CompilerServices.MethodImpl(System.Runtime.CompilerServices.MethodImplOptions.NoInlining)]
        private static void RunGame()
        {
            CoreWebView2Environment.SetLoaderDllFolderPath(AppDomain.CurrentDomain.BaseDirectory);
            try { CoreWebView2Environment.GetAvailableBrowserVersionString(); }
            catch (WebView2RuntimeNotFoundException) { ShowError(RuntimeHelp); return; }
            using (var game = new GameWindow()) Application.Run(game);
        }

        internal static void ShowError(string reason)
        {
            MessageBox.Show(reason, Title, MessageBoxButtons.OK, MessageBoxIcon.Warning);
        }
    }

    internal sealed class GameWindow : Form
    {
        private const string Host = "play.epochsofempire.test";
        private const string Origin = "https://" + Host;
        private readonly WebView2 view;
        private bool borderless;
        private Rectangle windowBounds;
        private FormWindowState previousState;
        private bool closing;
        private int lastToggle = unchecked(Environment.TickCount - 500);

        internal GameWindow()
        {
            Text = Program.Title;
            Icon = Icon.ExtractAssociatedIcon(Application.ExecutablePath);
            BackColor = Color.FromArgb(11, 23, 37);
            StartPosition = FormStartPosition.CenterScreen;
            Rectangle work = Screen.FromPoint(Cursor.Position).WorkingArea;
            ClientSize = new Size(Math.Min(work.Width - 48, 1440), Math.Min(work.Height - 90, 900));
            MinimumSize = new Size(Math.Min(800, work.Width), Math.Min(480, work.Height));
            WindowState = FormWindowState.Maximized;
            view = new WebView2 { Dock = DockStyle.Fill, DefaultBackgroundColor = BackColor };
            Controls.Add(view);
            FormClosing += (s, e) => { closing = true; };
            Shown += Start;
        }

        // Keep the original offline origin and WebView profile for existing skirmish saves.
        private static bool GameUri(string text)
        {
            Uri u;
            return Uri.TryCreate(text, UriKind.Absolute, out u) && u.Scheme == "https"
                && u.Host == Host && u.IsDefaultPort && u.UserInfo.Length == 0
                && u.AbsolutePath == "/empire.html";
        }

        private async void Start(object sender, EventArgs e)
        {
            try
            {
                string app = AppDomain.CurrentDomain.BaseDirectory;
                string home = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
                                           "Epochs of Empire", "WebView");
                Directory.CreateDirectory(home);
                var env = await CoreWebView2Environment.CreateAsync(null, home);
                if (closing) return;
                await view.EnsureCoreWebView2Async(env);
                if (closing) return;
                var web = view.CoreWebView2;
                view.AllowExternalDrop = false;
                var settings = web.Settings;
                settings.AreDevToolsEnabled = false;
                settings.AreDefaultContextMenusEnabled = false;
                settings.AreBrowserAcceleratorKeysEnabled = false;
                settings.AreHostObjectsAllowed = false;
                settings.IsStatusBarEnabled = false;
                settings.IsZoomControlEnabled = false;
                settings.IsPinchZoomEnabled = false;
                settings.IsWebMessageEnabled = true;

                web.SetVirtualHostNameToFolderMapping(Host, Path.Combine(app, "Data"),
                    CoreWebView2HostResourceAccessKind.Deny);
                web.NavigationStarting += (s, nav) => { nav.Cancel = !GameUri(nav.Uri); };
                web.NewWindowRequested += (s, request) => { request.Handled = true; };
                web.PermissionRequested += (s, request) => { request.State = CoreWebView2PermissionState.Deny; };
                web.AddWebResourceRequestedFilter("*", CoreWebView2WebResourceContext.All);
                web.WebResourceRequested += (s, request) =>
                {
                    string url = request.Request.Uri;
                    if (GameUri(url) || url.StartsWith("data:", StringComparison.OrdinalIgnoreCase)
                        || url.StartsWith("blob:" + Origin + "/", StringComparison.OrdinalIgnoreCase)) return;
                    request.Response = env.CreateWebResourceResponse(null, 403, "Offline", "");
                };
                web.WindowCloseRequested += (s, args) => ExitGame();
                web.WebMessageReceived += (s, msg) =>
                {
                    if (closing || !GameUri(msg.Source)) return;
                    if (msg.WebMessageAsJson == "\"toggle-fullscreen\"") Toggle();
                    else if (msg.WebMessageAsJson == "\"quit\"") ExitGame();
                };
                web.ContainsFullScreenElementChanged += (s, args) =>
                {
                    if (!closing) SetFullscreen(web.ContainsFullScreenElement);
                };
                web.NavigationCompleted += (s, nav) =>
                {
                    if (closing) return;
                    if (nav.IsSuccess) { view.Focus(); return; }
                    if (nav.WebErrorStatus != CoreWebView2WebErrorStatus.OperationCanceled)
                        Fail("The game page could not open. Extract the entire ZIP to a short folder path and try again.\r\n\r\n" + nav.WebErrorStatus);
                };
                web.ProcessFailed += (s, failure) =>
                {
                    if (failure.ProcessFailedKind == CoreWebView2ProcessFailedKind.BrowserProcessExited ||
                        failure.ProcessFailedKind == CoreWebView2ProcessFailedKind.RenderProcessExited)
                        Fail("The game window stopped responding. Close it and relaunch the game to restore your last save.");
                };
                using (var stream = Assembly.GetExecutingAssembly().GetManifestResourceStream("Epochs.Keys"))
                using (var sr = new StreamReader(stream))
                    await web.AddScriptToExecuteOnDocumentCreatedAsync(sr.ReadToEnd());
                if (!closing) web.Navigate(Origin + "/empire.html");
            }
            catch (WebView2RuntimeNotFoundException) { Fail(Program.RuntimeHelp); }
            catch (Exception ex)
            {
                Fail("Could not open the game. " + Program.RuntimeHelp + "\r\n\r\n" + ex.Message);
            }
        }

        private void Fail(string message)
        {
            if (closing || IsDisposed) return;
            closing = true;
            BeginInvoke((Action)(() => { Program.ShowError(message); Close(); }));
        }

        private void ExitGame()
        {
            if (closing || IsDisposed) return;
            closing = true;
            BeginInvoke((Action)Close);
        }

        protected override bool ProcessCmdKey(ref Message message, Keys keys)
        {
            if (keys == Keys.F11)
            {
                if ((message.LParam.ToInt64() & 0x40000000L) == 0) Toggle();
                return true;
            }
            return base.ProcessCmdKey(ref message, keys);
        }

        private void Toggle()
        {
            if (closing || unchecked(Environment.TickCount - lastToggle) < 160) return;
            lastToggle = Environment.TickCount;
            if (borderless && view.CoreWebView2 != null && view.CoreWebView2.ContainsFullScreenElement)
                view.CoreWebView2.ExecuteScriptAsync("if(document.fullscreenElement)document.exitFullscreen()");
            SetFullscreen(!borderless);
        }

        private void SetFullscreen(bool fullscreen)
        {
            if (borderless == fullscreen || closing) return;
            borderless = fullscreen;
            SuspendLayout();
            if (fullscreen)
            {
                previousState = WindowState;
                windowBounds = previousState == FormWindowState.Normal ? Bounds : RestoreBounds;
                var monitor = Screen.FromControl(this);
                WindowState = FormWindowState.Normal;
                FormBorderStyle = FormBorderStyle.None;
                Bounds = monitor.Bounds;
            }
            else
            {
                FormBorderStyle = FormBorderStyle.Sizable;
                Bounds = windowBounds;
                WindowState = previousState;
            }
            ResumeLayout(true);
            view.Focus();
        }
    }
}
