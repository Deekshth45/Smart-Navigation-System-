
package navigation;

import java.util.Scanner;

public class SmartNavigationSystem {

    public static void main(String[] args) {

        Scanner scanner = new Scanner(System.in);

        Graph graph = new Graph();

        graph.addRoad("College", "Railway Station", 5);
        graph.addRoad("College", "Bus Stand", 3);
        graph.addRoad("Bus Stand", "Shopping Mall", 4);
        graph.addRoad("Railway Station", "Shopping Mall", 2);
        graph.addRoad("Shopping Mall", "Airport", 6);
        graph.addRoad("Bus Stand", "Airport", 12);
        graph.addRoad("Airport", "Hospital", 3);
        graph.addRoad("Shopping Mall", "Hospital", 8);

        System.out.println("=================================");
        System.out.println("     SMART NAVIGATION SYSTEM");
        System.out.println("=================================");

        System.out.println("\nAvailable Locations:");

        for (String location : graph.getLocations()) {
            System.out.println("- " + location);
        }

        System.out.print("\nEnter Starting Location: ");
        String source = scanner.nextLine().trim();

        System.out.print("Enter Destination: ");
        String destination = scanner.nextLine().trim();

        PathResult result = graph.findShortestPath(source, destination);

        System.out.println("\n=================================");

        if (result.isRouteFound()) {

            System.out.println("SHORTEST ROUTE FOUND");

            System.out.println("\nRoute:");

            for (int i = 0; i < result.getPath().size(); i++) {

                System.out.print(result.getPath().get(i));

                if (i < result.getPath().size() - 1) {
                    System.out.print(" -> ");
                }
            }

            System.out.println("\n\nTotal Distance: "
                + result.getTotalDistance() + " km");

        } else {

            System.out.println("No route found.");
            System.out.println("Please check your locations.");

        }

        System.out.println("=================================");

        scanner.close();
    }
}
