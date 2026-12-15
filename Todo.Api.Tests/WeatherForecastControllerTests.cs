using Todo.Api.Controllers;

namespace Todo.Api.Tests;

public class WeatherForecastControllerTests
{
    private static readonly string[] ExpectedSummaries =
    [
        "Freezing", "Bracing", "Chilly", "Cool", "Mild", "Warm", "Balmy", "Hot", "Sweltering", "Scorching"
    ];

    [Fact]
    public void Get_ReturnsFiveForecastsWithExpectedRanges()
    {
        var controller = new WeatherForecastController();
        var today = DateOnly.FromDateTime(DateTime.Now);

        var forecasts = controller.Get().ToList();

        Assert.Equal(5, forecasts.Count);
        for (var i = 0; i < forecasts.Count; i++)
        {
            var forecast = forecasts[i];
            Assert.True(forecast.Date >= today.AddDays(i + 1) && forecast.Date <= today.AddDays(i + 2));
            Assert.InRange(forecast.TemperatureC, -20, 54);
            Assert.Contains(forecast.Summary, ExpectedSummaries);
        }
    }

    [Theory]
    [InlineData(0, 32)]
    [InlineData(25, 76)]
    [InlineData(100, 211)]
    [InlineData(-40, -39)]
    public void WeatherForecast_ComputesTemperatureF(int temperatureC, int expectedTemperatureF)
    {
        var forecast = new WeatherForecast { TemperatureC = temperatureC };

        Assert.Equal(expectedTemperatureF, forecast.TemperatureF);
    }
}
