
package navigation;

import java.util.List;

public class PathResult {
    private List<String> path;
    private double totalDistance;
    private boolean routeFound;

    public PathResult(List<String> path, double totalDistance, boolean routeFound) {
        this.path = path;
        this.totalDistance = totalDistance;
        this.routeFound = routeFound;
    }

    public List<String> getPath() {
        return path;
    }

    public double getTotalDistance() {
        return totalDistance;
    }

    public boolean isRouteFound() {
        return routeFound;
    }
}
