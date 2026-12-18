using System.Text.Json;

// .NET 10 file-based app. No Unity, packages or graphics code needed.
const int seed = 2021;
const int count = 5;
var baseline = Street(seed, 0, false);
var shared = Street(seed, 1, false);
var split = Street(seed, 1, true);
var chart = new Trace(seed, baseline, shared, split);


static (int[] colors, int[] floors) Run(int seed, int pots, bool separate)
{
    var buildings = new Random(seed);
    var decorations = separate ? new Random(seed ^ 0xFF) : buildings;
    var colors = new int[pots];
    var floors = new int[count];
    for (int i = 0; i < pots; i++) colors[i] = decorations.Next(1, 10);
    for (int i = 0; i < count; i++) floors[i] = buildings.Next(1, 10);
    return (colors, floors);
}

static Block Street(int seed, int pots, bool separate)
{
    var (colors, floors) = Run(seed, pots, separate);
    return new Block(colors.SingleOrDefault(), floors);
}

static void Require(bool ok, string description)
{
    if (!ok) throw new Exception(description);
}

// Known answer and repeatability. A matching pot color is deliberate for this example.
Require(baseline.floors.SequenceEqual(new[] {5, 8, 4, 9, 6}), "Baseline");
Require(shared.floors.SequenceEqual(new[] {8, 4, 9, 6, 7}), "Shared");
Require(shared.color == 5 && split.color == 5, "Color");
Require(split.floors.SequenceEqual(baseline.floors), "Separate stream");
for (int s = 0; s < 4096; ++s)
{
    var original = Run(s, 0, false).floors;
    var reference = new Random(s);
    int[] series = Enumerable.Range(0, count + 9).Select(_ => reference.Next(1, 10)).ToArray();
    foreach (int p in new[] {0, 1, 2, 9})
    {
        var coupled = Run(s, p, false);
        Require(coupled.colors.Concat(coupled.floors).SequenceEqual(series.Take(p + count)), "Draw order");
        Require(Run(s, p, true).floors.SequenceEqual(original), "Cosmetic draws changed the buildings");
    }
}
var scenes = new[] { 2021, 3371, 42, 30, 17, 91 }.Select(s =>
    new Trace(s, Street(s, 0, false), Street(s, 1, false), Street(s, 1, true))).ToArray();
var gallery = JsonSerializer.Serialize(scenes, TraceContext.Default.TraceArray);
if (args.Contains("--verify"))
    Require(File.ReadAllText("../docs/flowerpot/examples.json").Trim().ReplaceLineEndings() == gallery.Trim().ReplaceLineEndings(), "Examples differ");
else
    File.WriteAllText("../docs/flowerpot/examples.json", gallery + Environment.NewLine);
var json = JsonSerializer.Serialize(chart, TraceContext.Default.Trace);
if (args.Contains("--verify"))
    Require(File.ReadAllText("trace.json").Trim().ReplaceLineEndings() == json.Trim().ReplaceLineEndings(), "Trace differs");
else
    File.WriteAllText("trace.json", json + Environment.NewLine);
Console.WriteLine(json);
Console.WriteLine("Passed 4,096 seeds x 4 decoration counts. Floor changes for this example:");
Console.WriteLine($"Shared {baseline.floors.Zip(shared.floors).Count(p => p.First != p.Second)}/{count}");
Console.WriteLine($"Split  {baseline.floors.Zip(split.floors).Count(p => p.First != p.Second)}/{count}");

record Block(int color, int[] floors);

record Trace(int seed, Block baseline, Block shared, Block split);
[System.Text.Json.Serialization.JsonSourceGenerationOptions(WriteIndented = true)]
[System.Text.Json.Serialization.JsonSerializable(typeof(Trace))]
[System.Text.Json.Serialization.JsonSerializable(typeof(Trace[]))]
partial class TraceContext : System.Text.Json.Serialization.JsonSerializerContext { }
