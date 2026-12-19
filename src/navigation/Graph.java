
package navigation;

import java.util.*;

public class Graph {

    private Map<String, List<Edge>> adjacencyList;

    private static class Node {
        String location;
        double distance;

        Node(String location, double distance) {
            this.location = location;
            this.distance = distance;
        }
    }

    public Graph() {
        adjacencyList = new HashMap<>();
    }

    public void addLocation(String location) {
        adjacencyList.putIfAbsent(location, new ArrayList<>());
    }

    public void addRoad(String source, String destination, double distance) {

        if (distance <= 0) {
            throw new IllegalArgumentException("Distance must be positive.");
        }

        addLocation(source);
        addLocation(destination);

        adjacencyList.get(source).add(new Edge(destination, distance));
        adjacencyList.get(destination).add(new Edge(source, distance));
    }

    public Set<String> getLocations() {
        return adjacencyList.keySet();
    }

    public PathResult findShortestPath(String source, String destination) {

        if (!adjacencyList.containsKey(source) ||
            !adjacencyList.containsKey(destination)) {
            return new PathResult(new ArrayList<>(), 0, false);
        }

        Map<String, Double> distances = new HashMap<>();
        Map<String, String> previous = new HashMap<>();

        for (String location : adjacencyList.keySet()) {
            distances.put(location, Double.POSITIVE_INFINITY);
        }

        distances.put(source, 0.0);

        PriorityQueue<Node> queue = new PriorityQueue<>(
            Comparator.comparingDouble(node -> node.distance)
        );

        queue.add(new Node(source, 0));

        while (!queue.isEmpty()) {

            Node current = queue.poll();

            if (current.distance > distances.get(current.location)) {
                continue;
            }

            if (current.location.equals(destination)) {
                break;
            }

            for (Edge edge : adjacencyList.get(current.location)) {

                String neighbor = edge.getDestination();

                double newDistance =
                    current.distance + edge.getDistance();

                if (newDistance < distances.get(neighbor)) {

                    distances.put(neighbor, newDistance);

                    previous.put(neighbor, current.location);

                    queue.add(new Node(neighbor, newDistance));
                }
            }
        }

        if (distances.get(destination) == Double.POSITIVE_INFINITY) {
            return new PathResult(new ArrayList<>(), 0, false);
        }

        List<String> path = new ArrayList<>();

        String current = destination;

        while (current != null) {
            path.add(current);
            current = previous.get(current);
        }

        Collections.reverse(path);

        return new PathResult(
            path,
            distances.get(destination),
            true
        );
    }
}
